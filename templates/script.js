const dropzone = document.getElementById("dropzone");

document.querySelectorAll(".block").forEach(block => {
    block.addEventListener("dragstart", e => {
        e.dataTransfer.setData("type", block.dataset.type);
    });
});

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

dropzone.addEventListener("dragover", e => e.preventDefault());

dropzone.addEventListener("drop", e => {
    let type = e.dataTransfer.getData("type");

    let newBlock = document.createElement("div");
    newBlock.className = "block";
    newBlock.dataset.type = type;
    newBlock.textContent = e.target.textContent;
    newBlock.textContent = {
        move: "Двигаться вперёд",
        turn: "Повернуть",
        repeat: "Повторить 5 раз",
        if: "Если стена → повернуть"
    }[type];

    dropzone.appendChild(newBlock);
});

async function checkWallAndTurn() {
    if (robot.x < 0 || robot.x > canvas.width || robot.y < 0 || robot.y > canvas.height) {
        await turnSmooth();
    }
}

const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

let robot = { x: 125, y: 125, angle: 0 };

function drawRobot() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.save();
    ctx.translate(robot.x, robot.y);
    ctx.rotate(robot.angle);
    ctx.fillStyle = "red";
    ctx.fillRect(-10, -10, 20, 20);
    ctx.restore();
}

async function moveForwardSmooth(steps = 20, delay = 20) {
    const dx = Math.cos(robot.angle);
    const dy = Math.sin(robot.angle);

    for (let i = 0; i < steps; i++) {
        robot.x += dx;
        robot.y += dy;

        if (robot.x < 0) robot.x = canvas.width;
        if (robot.x > canvas.width) robot.x = 0;
        if (robot.y < 0) robot.y = canvas.height;
        if (robot.y > canvas.height) robot.y = 0;

        drawRobot();
        await sleep(delay);
    }
}

async function turnSmooth() {
    const steps = 10;
    const dAngle = (Math.PI / 2) / steps;

    for (let i = 0; i < steps; i++) {
        robot.angle += dAngle;
        drawRobot();
        await sleep(50);
    }
}


async function executeBlocks(blocks) {
    for (let block of blocks) {
        if (block.dataset.type === "move") await moveForwardSmooth();
        if (block.dataset.type === "turn") await turnSmooth();
        if (block.dataset.type === "repeat") {
            for (let i = 0; i < 5; i++) await moveForwardSmooth();
        }
        if (block.dataset.type === "if") {
            await checkWallAndTurn();
        }
    }
}

document.getElementById("run-btn").onclick = async () => {
    robot = { x: 125, y: 125, angle: 0 };
    drawRobot();

    const blocks = Array.from(dropzone.children);
    await executeBlocks(blocks);
};



async function saveProject() {
    const name = document.getElementById("project-name").value;
    const blocks = Array.from(dropzone.children)
    .filter(b => b.dataset.type)
    .map(b => b.dataset.type);

    await fetch("http://127.0.0.1:8000/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, blocks })
    });

    alert("Проект сохранён!");
}

async function loadProject() {
    const name = document.getElementById("project-name").value;

    const res = await fetch("http://127.0.0.1:8000/load/" + name);
    const data = await res.json();

    dropzone.innerHTML = "";

    data.blocks.forEach(type => {
        let b = document.createElement("div");
        b.className = "block";
        b.dataset.type = type;
        b.textContent = {
            move: "Двигаться вперёд",
            turn: "Повернуть",
            repeat: "Повторить 5 раз",
            if: "Если стена → повернуть"
        }[type];
        dropzone.appendChild(b);
    });
}
