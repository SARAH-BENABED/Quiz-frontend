let timeLeft ;
let timeInterval ;
let questions = [] ;

function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const temp = array[i];
        array[i] = array[j];
        array[j] = temp;
    }
    return array;
}

function startTimer() {
    const timeElement = document.getElementById("timer") ;
    timeElement.style.color = "black"
    timeLeft = 20
    timeInterval = setInterval(()=>{
        timeElement.innerText = `Time Left : ${timeLeft} s` ;
        if(timeLeft<=5) {
            timeElement.style.color = "red" ;
        }
        timeLeft-- ;
        if(timeLeft<0) {
            clearInterval(timeInterval) ;
            timeElement.innerText =  `Time is up !` ;
            const submitBtn = document.getElementById("submitBtn") ;
            submitBtn.disabled = true ;
            submitQuiz() ;
            
        }
        
    }, 1000) ;
}


async function loadQuiz() {
    document.getElementById("result").textContent = "" ;
    clearInterval(timeInterval) ;

    const timeElement = document.getElementById("timer") ;
    timeElement.innerText = "" ;

    const response = await fetch("http://localhost:8080/quiz/generate") ;
    const data = await response.json() ;
    const shuffled = shuffleArray(data);
    questions = shuffled.slice(0,3) ;

    const form = document.getElementById("quizForm") ;
    form.innerHTML = "" ;

    questions.forEach((q,index)=>{
        const div = document.createElement("div") ;
        div.innerHTML += `<p>${q.questionText}</p>` ;

        if(q.type == "MCQ") {
            q.options.forEach((opt,i)=>{
                div.innerHTML += `
                <label>
                    <input type="radio" name="q${index}" value="${i}">
                    ${opt}
                </label><br>
                ` ;
            }) ;
        }

        else if(q.type == "TRUE_FALSE") {
            div.innerHTML += `
                <label><input type="radio" name="q${index}" value="true">  true </label>
                <label><input type="radio" name="q${index}" value="false">  false </label>
                ` ;
        }
        else if(q.type == "TEXT") {
            div.innerHTML += `
                <input type="text" name="q${index}">
            ` ;
        }
   
        form.appendChild(div) ;

    }) ;
    document.getElementById("submitButton").innerHTML = `
        <button onclick="submitQuiz()" class="button" id="submitBtn">Submit Quiz</button>
        ` ;
    startTimer() ;
}



async function submitQuiz() {
    clearInterval(timeInterval) ;

    const submitBtn = document.getElementById("submitBtn") ;
    submitBtn.disabled = true ;

    const form = document.getElementById("quizForm") ;
    const formData = new FormData(form) ;

    const answers =  [] ;
    const ids = [] ;

    questions.forEach((q,index)=>{
        ids.push(q.id) ;
        let value = formData.get(`q${index}`) ;
        
        if(value == null) {
            answers.push(null) ;
            return ;
        }


        if(q.type == "MCQ"  ) {
            value = parseInt(value) ;
        }
        else if(q.type == "TRUE_FALSE"  ) {
            value = (value === "true") ;
        }
        else if(q.type == "TEXT"  ) {
            value = value ;
        }
        answers.push(value) ;
    })

    const requestBody = {
        ids : ids ,
        attempt : {
            answers : answers ,
        },
    } ;

    const response = await fetch("http://localhost:8080/quiz", {
        method : "POST" ,
        headers : {
            "Content-Type" :  "application/json"
        },
        body : JSON.stringify(requestBody),
        
    }) ;
    const score = await response.json() ;
    document.getElementById("result").textContent = `
    Your Score is ${score}
    `
}