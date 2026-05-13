window.onload = function(){
    fetch('/course/all')
        .then(response => response.json())
        .then(data => showCourses(data))
        .catch(console.error);
}

function newRow(course) { // Find a <table> element with id="myTable": 
    var table = document.getElementById("myTable"); 
    // Create an empty <tr> element and add it to the last position of the table: 
    var row = table.insertRow(table.length); 
    // Insert new cells (<td> elements) in new <tr> element: 
    var td=[] 
    // Iterate the loop till the row 0 cell length in the table 
    for(var i = 0; i<table.rows[0].cells.length; i++){ td[i] = row.insertCell(i); } 
    // Add course detail to the new cells: 
    td[0].innerHTML = course.cid; 
    td[1].innerHTML = course.coursename; 
    td[2].innerHTML = '<input type="button" onclick="deleteCourse(this)" value="delete" id="button-1">'; 
    td[3].innerHTML = '<input type="button" onclick="updateCourse(this)" value="edit" id="button-2">'; 
}

function showCourses(data) {
    const courses = data;
    courses.forEach(course => {
        newRow(course)
    });
}

function showCourse(data) {
    const course = data;
    newRow(course)//converting json obj to js obj
}

function resetform(){
    document.getElementById("cid").value = "";
    document.getElementById("cname").value = "";
}

//helper to func to retrieve the updated data
function getFormData(){
    var data = {
    cid : parseInt(document.getElementById("cid").value),//while storing data in db it should be in int format
    coursename : document.getElementById("cname").value
    }
    return data
}

function addCourse(){
    //retrieve from data
    data = getFormData()
    if (isNaN(data.cid)) {
        alert("Enter a valid course id")
        return
    } else if(data.coursename == ""){
        alert("course name cannot be empty")
        return
    }

    //call the add course api to store from data
    fetch('/course/add',{
        method: "POST",
        body: JSON.stringify(data),//converting js object to json string type
        headers: {"Content-type": "application/json; charset=UTF-8"}
    }).then(response1 =>{//output from fetch which is response body will be input for then
        var cid = data.cid;//storing cid from the above data object
        if (response1.ok) {
            fetch('/course/'+cid)//retrieving the course details 
            .then(response2 => response2.json())
            .then(data => showCourse(data))//data inside response body
        }else{//if theres an error
            throw new Error(response1.status)
        }
    }).catch(e =>{
        if (e.message == 401){
            alert("User not logged in.")
            window.open("index.html","_self")
        }else if(e.message == 500){
            alert("server error!")
        }
    });
    resetform()
}

var selectedRow = null;
function updateCourse(input) {
    //this = <input> => td => tr
    selectedRow = input.parentElement.parentElement;//it is the tr and inside this element there is input element

    //display row data in the form
    document.getElementById("cid").value = selectedRow.cells[0].innerHTML;
    document.getElementById("cname").value = selectedRow.cells[1].innerHTML;

    var btn = document.getElementById("button-add");
    if (btn) {
        cid = selectedRow.cells[0].innerHTML;
        btn.innerHTML = "Update";
        btn.setAttribute("onclick","updateAPIRequest(cid)");
    }
}

function updateAPIRequest(oldcid){
    //data to be sent to the Update request
    newData = getFormData()
    fetch('/course/'+oldcid,{
        method: "PUT",
        body: JSON.stringify(newData),
        headers: {"Content-type": "application/json; charset=UTF-8"}
    }).then(res=>{
        if (res.ok){
            //fill in selected row with updated value
            selectedRow.cells[0].innerHTML = newData.cid;
            selectedRow.cells[1].innerHTML = newData.coursename;
            //set to previous value
            var btn = document.getElementById("button-add");
            btn.innerHTML = "Add";
            btn.setAttribute("onclick","addCourse()")
            selectedRow = null;

            resetform();
        }else {
            alert("server: update request error.")
        }
    })
}

function deleteCourse(input){
    if (confirm("are you sure to delete")){
        selectedRow = input.parentElement.parentElement;
        cid = selectedRow.cells[0].innerHTML;

        fetch('/course/'+cid, {
            method: "DELETE",
            headers: {"Content-type": "application/json; charset=UTF-8"}
        }).then(res => {
            if (res.ok){
                var rowIndex = selectedRow.rowIndex;
                document.getElementById("myTable").deleteRow(rowIndex)
                selectedRow = null;
            }else {
                alert("error in deleting")
            }
    })
    }
}