
function simulate() {
    const ref = document.getElementById("reference").value.split(" ").map(Number);
    const frameCount = parseInt(document.getElementById("frames").value);
    const algo = document.getElementById("algorithm").value;

    let frames = Array(frameCount).fill(null);
    let refBits = Array(frameCount).fill(0);
    let fifoPointer = 0;

    let hits = 0;
    let misses = 0;

    const steps = [];

    // ---- PRECOMPUTE STEPS ----
    ref.forEach((page, index) => {
        let status = "Hit";

        if (frames.includes(page)) {
            hits++;
            if (algo === "SC") {
                refBits[frames.indexOf(page)] = 1;
            }
        } else {
            misses++;
            status = "Miss";

            if (algo === "FIFO") {
                frames[fifoPointer] = page;
                fifoPointer = (fifoPointer + 1) % frameCount;
            }
            else if (algo === "LRU") {
                let lruIndex = 0;
                let min = Infinity;
                frames.forEach((f, i) => {
                    let lastUsed = ref.slice(0, index).lastIndexOf(f);
                    if (lastUsed < min) {
                        min = lastUsed;
                        lruIndex = i;
                    }
                });
                frames[lruIndex] = page;
            }
            else if (algo === "OPT") {
                let farthest = -1;
                let replaceIndex = 0;
                frames.forEach((f, i) => {
                    let nextUse = ref.slice(index + 1).indexOf(f);
                    if (nextUse === -1) {
                        replaceIndex = i;
                        farthest = Infinity;
                    } else if (nextUse > farthest) {
                        farthest = nextUse;
                        replaceIndex = i;
                    }
                });
                frames[replaceIndex] = page;
            }
            else if (algo === "SC") {
                while (true) {
                    if (frames[fifoPointer] === null || refBits[fifoPointer] === 0) {
                        frames[fifoPointer] = page;
                        refBits[fifoPointer] = 1;
                        fifoPointer = (fifoPointer + 1) % frameCount;
                        break;
                    }
                    refBits[fifoPointer] = 0;
                    fifoPointer = (fifoPointer + 1) % frameCount;
                }
            }
        }

        steps.push({
            page,
            frames: [...frames],
            refBits: [...refBits],
            status
        });
    });

    // ---- RENDER TABLE HEADER ----
    let tableHTML = "<table><tr><th>Page</th>";
    for (let i = 0; i < frameCount; i++) {
        tableHTML += `<th>Frame ${i+1}</th>`;
    }
    tableHTML += "<th>Status</th></tr></table>";

    document.getElementById("output").innerHTML = tableHTML;
    const table = document.querySelector("table");

    // ---- ANIMATE STEP BY STEP ----
    steps.forEach((step, index) => {
        setTimeout(() => {
            const row = document.createElement("tr");
            row.classList.add("step-row");

            row.innerHTML = `<td>${step.page}</td>`;

            step.frames.forEach((f, i) => {
                if (algo === "SC") {
                    row.innerHTML += `
                        <td class="frame-cell">
                            ${f !== null ? f : "-"}
                            <span class="ref-bit">R=${step.refBits[i]}</span>
                        </td>`;
                } else {
                    row.innerHTML += `<td>${f !== null ? f : "-"}</td>`;
                }
            });

            row.innerHTML += `<td class="${step.status === 'Hit' ? 'hit' : 'miss'}">${step.status}</td>`;

            table.appendChild(row);

            requestAnimationFrame(() => {
                row.classList.add("show");
            });
        }, index * 1000); // ⏱ animation speed
    });

    const total = hits + misses;
    document.getElementById("summary").innerHTML = `
        Total Hits: ${hits} <br>
        Total Misses: ${misses} <br>
        Hit Ratio: ${(hits / total).toFixed(2)} <br>
        Miss Ratio: ${(misses / total).toFixed(2)}
    `;
}

