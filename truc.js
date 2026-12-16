let week = document.querySelector("#week"); 
// générer les slots du matin
let morningSlots = ``;
for (let i = 0 ; i <= 13; i++) {
    morningSlots += `<div class="slot">${i}</div>`
}
let day = `
    <div class="day">
        <div>
            <h3>Monday</h3>
            <h4>21 sep</h4>
        </div>
        <div id="time">
            <h3>Morning</h3>
            <div class="morningSlots">
                ${morningSlots}
            </div>
            <h3>Afternoon</h3>
            <div class="afternoonSlots">

            </div>
        </div>
    </div>
`;
week.innerHTML = day;
