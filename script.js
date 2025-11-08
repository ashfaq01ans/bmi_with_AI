
const bmitext = document.getElementById("bmi");
const desctext = document.getElementById("desc");
const form = document.querySelector("form");

// DOM lists
const risksUL = document.getElementById("risks");
const dietUL = document.getElementById("diet");
const exerciseUL = document.getElementById("exercise");
const adviceUL = document.getElementById("advice");
const summaryP = document.getElementById("summary");

form.addEventListener("submit", onFormSubmit);

function onFormSubmit(e) {
  e.preventDefault();

  let weight = parseFloat(form.weight.value);
  let height = parseFloat(form.height.value);
  let age = parseFloat(form.age.value);
 
 

  if (isNaN(weight) || isNaN(height) || weight <= 0 || height <= 0 ||age<= 0 || age>=120 || isNaN(age) ) {
    alert("Enter valid Parameters");
    return;
  }

  const bmi = weight / Math.pow(height / 100, 2);
  bmitext.textContent = bmi.toFixed(2);
  const desc = interpretBMI(bmi);
  bmitext.classList.add(desc);

  desctext.innerHTML = `You are <strong> ${desc}</strong>`;

  document.getElementById("loading").textContent = "Tailoring personalized report...";


  getBMIReport(bmi).then(result => {
  document.getElementById("loading").textContent = ""; 
  displayReport(result);
});

}

function interpretBMI(bmi) {
  if (bmi < 18.5) return "Underweight";
  if (bmi < 25) return "Normal";
  if (bmi < 30) return "Overweight";
  return "Obese";
}

async function getBMIReport(bmi) {
  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": "Bearer sk-YOUR_API_KEY"
    },
    body: JSON.stringify({
      model: "openai/gpt-4o-mini",
      messages: [
        {
          role: "user",
          content: `
My BMI is ${bmi} and age is ${age}. Give STRICTLY this format:

### Risks
- point1
- point2
- point3

### Diet
- point1
- point2
- point3

### Exercise
- point1
- point2
- point3

### Advice
- point1
- point2
- point3

### Summary
2–3 lines only.
          `
        }
      ]
    })
  });

  const data = await response.json();
  return data.choices[0].message.content;
}

function displayReport(text) {
  // Split safely
  const sections = text.split("### ").filter(s => s.trim().length > 0);

  const result = {};

  sections.forEach(section => {
    const [titleLine, ...rest] = section.split("\n");

    const title = titleLine.trim().toLowerCase(); // risks, diet...
    const bullets = rest.filter(line => line.trim().startsWith("-"));
    const cleaned = bullets.map(line => line.replace("-", "").trim());

    result[title] = cleaned;
  });

  // Insert into DOM safely
  insertList(risksUL, result.risks || []);
  insertList(dietUL, result.diet || []);
  insertList(exerciseUL, result.exercise || []);
  insertList(adviceUL, result.advice || []);

  summaryP.textContent =
    (text.split("### Summary")[1] || "").replace(/[-#]/g, "").trim();
}

function insertList(ul, items) {
  ul.innerHTML = "";
  items.forEach(item => {
    const li = document.createElement("li");
    li.textContent = item;
    ul.appendChild(li);
  });
}
