function login() {
    var _data = {
        email : document.getElementById("email").value,
        password : document.getElementById("pw").value
    }
    fetch('/login', {
        method: "POST",
        body: JSON.stringify(_data),
        headers: {"Content-type": "application/json; charset=UTF-8"}
    })
    .then(response => {
    if (response.ok) {
        window.open("student.html", "_self")
    } else {
        alert("Login failed! Please check your credentials.")
    }
    }).catch(e => {
        console.error("Error during login:", e)
        alert("An error occurred during login. Please try again later.")
    });
}

function logout(){
    fetch('/logout')
    .then(response => {
        if (response.ok) {
            window.open("index.html", "_self")
        } else {
            throw new Error(response.statusText)
        }
    }).catch(e => {
        alert(e) 
    })
}