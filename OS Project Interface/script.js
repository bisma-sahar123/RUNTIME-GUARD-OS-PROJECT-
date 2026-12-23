const testProgramSelect = document.getElementById("testProgramSelect");
const cpuLimitInput = document.getElementById("cpuLimitInput");
const memLimitInput = document.getElementById("memLimitInput");
const pidsLimitInput = document.getElementById("pidsLimitInput");
const timeLimitInput = document.getElementById("timeLimitInput");
const responseModeSelect = document.getElementById("responseModeSelect");
const cliCommandText = document.getElementById("cliCommandText");

const startBtn = document.getElementById("startBtn");
const resetBtn = document.getElementById("resetBtn");
const downloadReportBtn = document.getElementById("downloadReportBtn");
const reportFileInput = document.getElementById("reportFileInput");

const systemStatusBadge = document.getElementById("systemStatusBadge");
const cpuMetric = document.getElementById("cpuMetric");
const memMetric = document.getElementById("memMetric");
const pidsMetric = document.getElementById("pidsMetric");
const timeMetric = document.getElementById("timeMetric");

const cpuCapText = document.getElementById("cpuCapText");
const memCapText = document.getElementById("memCapText");
const pidsCapText = document.getElementById("pidsCapText");
const timeCapText = document.getElementById("timeCapText");

const consoleOutput = document.getElementById("consoleOutput");
const processTreeOutput = document.getElementById("processTreeOutput");
const finalReportOutput = document.getElementById("finalReportOutput");

let monitorInterval = null;
let latestReportFilename = "report.txt";
let latestReportContent = "";

function getTimeString() {
    const now = new Date();
    return now.toTimeString().split(" ")[0];
}

function setStatus(text, className) {
    systemStatusBadge.textContent = "STATUS: " + text;
    systemStatusBadge.className = "status-badge " + className;
}

function highlightStep(activeId) {
    const steps = ["stepStart", "stepMonitor", "stepFreeze", "stepAction", "stepReport"];
    steps.forEach(id => {
        document.getElementById(id).classList.remove("active");
    });
    if (activeId) {
        document.getElementById(activeId).classList.add("active");
    }
}

function updateCliPreview() {
    const program = testProgramSelect.value;
    const cpu = cpuLimitInput.value;
    const mem = memLimitInput.value;
    const pids = pidsLimitInput.value;
    const time = timeLimitInput.value;
    const mode = responseModeSelect.value;

    cliCommandText.textContent = `sudo ./guard ${cpu} ${mem} ${pids} ${time} ${mode} ${program}`;
    cpuCapText.textContent = `Limit: ${cpu}%`;
    memCapText.textContent = `Limit: ${mem} MB`;
    pidsCapText.textContent = `Limit: ${pids}`;
    timeCapText.textContent = `Limit: ${time}s`;
}

// Auto-preset sensible defaults when switching test program (matches demo order)
testProgramSelect.addEventListener("change", () => {
    const prog = testProgramSelect.value;
    if (prog.includes("p_normal")) {
        cpuLimitInput.value = 80; memLimitInput.value = 200; pidsLimitInput.value = 10; timeLimitInput.value = 10; responseModeSelect.value = "stop";
    } else if (prog.includes("p_cpu")) {
        cpuLimitInput.value = 30; memLimitInput.value = 200; pidsLimitInput.value = 10; timeLimitInput.value = 10; responseModeSelect.value = "resume";
    } else if (prog.includes("p_mem")) {
        cpuLimitInput.value = 80; memLimitInput.value = 30; pidsLimitInput.value = 10; timeLimitInput.value = 10; responseModeSelect.value = "stop";
    } else if (prog.includes("p_pids")) {
        cpuLimitInput.value = 80; memLimitInput.value = 200; pidsLimitInput.value = 4; timeLimitInput.value = 10; responseModeSelect.value = "stop";
    } else if (prog.includes("p_time")) {
        cpuLimitInput.value = 80; memLimitInput.value = 200; pidsLimitInput.value = 10; timeLimitInput.value = 2; responseModeSelect.value = "stop";
    }
    updateCliPreview();
});

[cpuLimitInput, memLimitInput, pidsLimitInput, timeLimitInput, responseModeSelect].forEach(el => {
    el.addEventListener("input", updateCliPreview);
});

function appendLog(line) {
    consoleOutput.textContent += "\n" + line;
    consoleOutput.scrollTop = consoleOutput.scrollHeight;
}

function buildProcessTreeText(programPath, pidCount, stateChar) {
    const binaryName = programPath.split("/").pop();
    const basePid = 8350;
    const guardPid = basePid - 1;
    let lines = [];
    for (let i = 0; i < pidCount; i++) {
        const currentPid = basePid + i;
        const parentPid = (i === 0) ? guardPid : basePid;
        lines.push(`PID ${currentPid} (PPID ${parentPid}, name ${binaryName}, state ${stateChar})`);
    }
    return lines.join("\n");
}

function startSimulation() {
    if (monitorInterval) clearInterval(monitorInterval);

    const programPath = testProgramSelect.value;
    const cpuLimit = parseFloat(cpuLimitInput.value);
    const memLimit = parseFloat(memLimitInput.value);
    const pidsLimit = parseInt(pidsLimitInput.value, 10);
    const timeLimit = parseFloat(timeLimitInput.value);
    const responseMode = responseModeSelect.value;

    let elapsedSeconds = 0.0;
    let currentCpu = 0;
    let currentMem = 0.25;
    let currentPids = 1;
    let hasResumedOnce = false;
    let tickCount = 0;

    consoleOutput.textContent = `[${getTimeString()}] Created cgroup /sys/fs/cgroup/runtimeguard_7412`;
    appendLog(`[${getTimeString()}] Set cpu.max, memory.max (+20MB buffer), pids.max (+5 buffer)`);
    appendLog(`[${getTimeString()}] Forked & executed ${programPath}`);

    processTreeOutput.textContent = "Monitoring active... awaiting violation or completion.";
    finalReportOutput.textContent = "Running...";
    downloadReportBtn.disabled = true;
    startBtn.disabled = true;

    setStatus("RUNNING", "running");
    highlightStep("stepStart");

    monitorInterval = setInterval(() => {
        tickCount += 1;
        elapsedSeconds = +(elapsedSeconds + 0.5).toFixed(1);
        highlightStep("stepMonitor");

        // Simulate realistic metrics matching actual C++ test programs
        if (programPath.includes("p_normal")) {
            currentCpu = 0;
            currentMem = 0.5;
            currentPids = 1;
        } else if (programPath.includes("p_cpu")) {
            currentCpu = (tickCount % 4 === 0) ? 32 : 30;
            currentMem = 0.25;
            currentPids = 1;
        } else if (programPath.includes("p_mem")) {
            currentCpu = 12;
            currentMem = +(currentMem + 10.0).toFixed(2);
            currentPids = 1;
        } else if (programPath.includes("p_pids")) {
            currentCpu = 0;
            currentMem = 1.0;
            currentPids = Math.min(pidsLimit + 1, tickCount + 1);
        } else if (programPath.includes("p_time")) {
            currentCpu = 0;
            currentMem = 0.25;
            currentPids = 1;
        }

        cpuMetric.textContent = `${currentCpu}%`;
        memMetric.textContent = `${currentMem} MB`;
        pidsMetric.textContent = `${currentPids}`;
        timeMetric.textContent = `${elapsedSeconds}s`;

        appendLog(`[${getTimeString()}] CPU=${currentCpu}% MEM=${currentMem}MB PIDS=${currentPids}`);

        // Normal exit at 2.0s for p_normal
        if (programPath.includes("p_normal") && elapsedSeconds >= 2.0) {
            clearInterval(monitorInterval);
            const tree = buildProcessTreeText(programPath, 1, "S");
            processTreeOutput.textContent = tree;
            finishRun(false, "NONE", "", "", "NORMAL_EXIT", currentCpu, currentMem, 1, tree);
            return;
        }

        // Check violation rules in exact order of guard.cpp
        let violationReason = "";
        if (elapsedSeconds > timeLimit) {
            violationReason = "TIME_LIMIT";
        } else if (currentCpu > cpuLimit) {
            violationReason = "CPU_LIMIT";
        } else if (currentMem > memLimit) {
            violationReason = "MEM_LIMIT";
        } else if (currentPids > pidsLimit) {
            violationReason = "PIDS_LIMIT";
        }

        if (violationReason !== "") {
            const detectTime = getTimeString();
            const freezeTime = detectTime;
            const stateChar = programPath.includes("p_cpu") ? "R" : "S";
            const tree = buildProcessTreeText(programPath, currentPids, stateChar);

            highlightStep("stepFreeze");
            setStatus("FROZEN (EVIDENCE SAVED)", "frozen");
            appendLog(`Violation: ${violationReason} | Frozen at: ${freezeTime}`);
            processTreeOutput.textContent = `Confirmed cgroup.events -> frozen 1\n\n${tree}`;

            if (responseMode === "resume" && !hasResumedOnce) {
                hasResumedOnce = true;
                highlightStep("stepAction");
                appendLog(`Resumed once... (cgroup.freeze=0, SIGCONT sent)`);
                setStatus("RESUMED ONCE", "running");
                return;
            }

            clearInterval(monitorInterval);
            highlightStep("stepAction");
            const actionTaken = hasResumedOnce ? "KILLED_AFTER_RESUME" : "KILLED";
            appendLog(`Sent SIGTERM -> 200ms -> SIGKILL | Action: ${actionTaken}`);
            finishRun(true, violationReason, detectTime, freezeTime, actionTaken, currentCpu, currentMem, currentPids, tree);
        }
    }, 500);
}

function finishRun(isViolation, reason, detectTime, freezeTime, action, cpu, mem, pids, tree) {
    highlightStep("stepReport");
    const epoch = Math.floor(Date.now() / 1000);
    latestReportFilename = (isViolation ? "incident_" : "run_") + epoch + ".txt";

    let lines = [
        `Program: ${testProgramSelect.value}`,
        `Violation: ${isViolation ? reason : "NONE"}`
    ];
    if (isViolation) {
        lines.push(`Detected: ${detectTime} | Frozen: ${freezeTime}`);
    }
    lines.push(`Action: ${action}`);
    lines.push(`CPU: ${cpu}% | MEM: ${mem}MB | PIDS: ${pids}`);
    lines.push(`Process Tree:\n${tree}`);

    latestReportContent = lines.join("\n");
    finalReportOutput.textContent = latestReportContent;
    downloadReportBtn.disabled = false;
    startBtn.disabled = false;

    appendLog(`Saved report: reports/${latestReportFilename} (chmod 0600)`);
    appendLog(`Cleaned up cgroup directory.`);

    if (isViolation) {
        setStatus(action, "killed");
    } else {
        setStatus("NORMAL EXIT", "normal");
    }
}

startBtn.addEventListener("click", startSimulation);

resetBtn.addEventListener("click", () => {
    if (monitorInterval) clearInterval(monitorInterval);
    startBtn.disabled = false;
    downloadReportBtn.disabled = true;
    cpuMetric.textContent = "0%";
    memMetric.textContent = "0.00 MB";
    pidsMetric.textContent = "0";
    timeMetric.textContent = "0.0s";
    consoleOutput.textContent = 'Ready. Select parameters and click "Start RuntimeGuard".';
    processTreeOutput.textContent = "No evidence captured yet.";
    finalReportOutput.textContent = "Report will appear here after execution completes...";
    setStatus("IDLE", "");
    highlightStep("stepStart");
});

downloadReportBtn.addEventListener("click", () => {
    const blob = new Blob([latestReportContent], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = latestReportFilename;
    link.click();
    URL.revokeObjectURL(url);
});

// Load real report file generated by C++ guard
reportFileInput.addEventListener("change", (event) => {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
        const text = e.target.result;
        latestReportFilename = file.name;
        latestReportContent = text;
        finalReportOutput.textContent = text;
        downloadReportBtn.disabled = false;

        const treeIndex = text.indexOf("Process Tree:");
        if (treeIndex !== -1) {
            processTreeOutput.textContent = text.slice(treeIndex);
        }
        appendLog(`[Loaded Real Report] ${file.name}`);
        setStatus("LOADED REAL REPORT", "normal");
    };
    reader.readAsText(file);
});

updateCliPreview();