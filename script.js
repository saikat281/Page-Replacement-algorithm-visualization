function simulate() {
    const ref = document.getElementById("reference").value.split(" ").map(Number);
    const frameCount = parseInt(document.getElementById("frames").value);
    const algo = document.getElementById("algorithm").value;

    let frames = Array(frameCount).fill(null);
    let refBits = Array(frameCount).fill(0); // for second chance
    let fifoPointer = 0;

    let hits = 0;
    let misses = 0;

    let html = "<table><tr><th>Page</th>";
    for (let i = 0; i < frameCount; i++) {
        html += `<th>Frame ${i + 1}</th>`;
    }
    html += "<th>Status</th></tr>";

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
                    if (frames[fifoPointer] === null) {
                        frames[fifoPointer] = page;
                        refBits[fifoPointer] = 0;
                        fifoPointer = (fifoPointer + 1) % frameCount;
                        break;
                    }
                    if (refBits[fifoPointer] === 0) {
                        frames[fifoPointer] = page;
                        refBits[fifoPointer] = 0;
                        fifoPointer = (fifoPointer + 1) % frameCount;
                        break;
                    }
                    refBits[fifoPointer] = 0;
                    fifoPointer = (fifoPointer + 1) % frameCount;
                }
            }
        }

        html += `<tr><td>${page}</td>`;
        frames.forEach((f, i) => {
            if (algo === "SC") {
                html += `
        <td class="frame-cell">
            ${f !== null ? f : "-"}
            <span class="ref-bit">R=${refBits[i]}</span>
        </td>`;
            } else {
                html += `<td>${f !== null ? f : "-"}</td>`;
            }
        });

        html += `<td class="${status === 'Hit' ? 'hit' : 'miss'}">${status}</td></tr>`;
    });

    html += "</table>";

    const total = hits + misses;
    const hitRatio = (hits / total).toFixed(2);
    const missRatio = (misses / total).toFixed(2);

    document.getElementById("output").innerHTML = html;
    document.getElementById("summary").innerHTML = `
        Total Hits: ${hits} <br>
        Total Misses: ${misses} <br>
        Hit Ratio: ${hitRatio} <br>
        Miss Ratio: ${missRatio}
    `;
}