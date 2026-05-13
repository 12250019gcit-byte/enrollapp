if (document.cookie == ""){
    alert("user not logged in")
    window.open("index.html","_self")//opening in the same tab
}else {
    console.log("cookie set")
}