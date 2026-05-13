window.onload = function(){
    fetch('/student/all')
        .then(response => response.text())
        .then(data => showStudents(data))
}

function newRow(student) { // Find a <table> element with id="myTable": 
    var table = document.getElementById("myTable"); 
    // Create an empty <tr> element and add it to the last position of the table: 
    var row = table.insertRow(table.length); 
    // Insert new cells (<td> elements) in new <tr> element: 
    var td=[] 
    // Iterate the loop till the row 0 cell length in the table 
    for(i=0; i<table.rows[0].cells.length; i++){ td[i] = row.insertCell(i); } 
    // Add student detail to the new cells: 
    td[0].innerHTML = student.stdid; 
    td[1].innerHTML = student.fname; 
    td[2].innerHTML = student.lname; 
    td[3].innerHTML = student.email; 
    td[4].innerHTML = '<input type="button" onclick="deleteStudent(this)"value="delete" id="button-1">'; 
    td[5].innerHTML = '<input type="button" onclick="updateStudent(this)" value="edit" id="button-2">'; 
}

function showStudents(data) {
    const students = JSON.parse(data)
    students.forEach(stud => {
        newRow(stud)
    });
}

function showStudent(data) {
    const student = JSON.parse(data)
    newRow(student)//converting json obj to js obj
}

function resetform(){
    document.getElementById("sid").value = "";
    document.getElementById("fname").value = "";
    document.getElementById("lname").value = "";
    document.getElementById("email").value = "";
}

//helper to func to retrieve the updated data
function getFormData(){
    var data = {
    stdid : parseInt(document.getElementById("sid").value),//while storing data in db it should be in int format
    fname : document.getElementById("fname").value,
    lname : document.getElementById("lname").value,
    email : document.getElementById("email").value
    }
    return data
}

function addStudent(){
    //retrieve from data
    data = getFormData()
    if (isNaN(data.stdid)) {
        alert("Enter a valid student id")
        return
    } else if(data.email == ""){
        alert("email cannot be empty")
        return
    }else if (data.fname == ""){
        alert("first name cannot be empty")
        return
    }

    //call the add student api to store from data
    fetch('/student/add',{
        method: "POST",
        body: JSON.stringify(data),//converting js object to json string type
        headers: {"Content-type": "application/json; charset-UTF-8"}
    }).then(response1 =>{//output from fetch which is response body will be input for then
        var sid = data.stdid;//storing stdid from the above data object
        if (response1.ok) {
            fetch('/student/'+sid)//retrieving the student details 
            .then(response2 => response2.text())
            .then(data => showStudent(data))//data inside response body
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
function updateStudent(input) {
    //this = <input> => td => tr
    selectedRow = input.parentElement.parentElement;//it is the tr and inside this element there is input element

    //display row data in the form
    document.getElementById("sid").value = selectedRow.cells[0].innerHTML;
    document.getElementById("fname").value = selectedRow.cells[1].innerHTML;
    document.getElementById("lname").value = selectedRow.cells[2].innerHTML;
    document.getElementById("email").value = selectedRow.cells[3].innerHTML;

    var btn = document.getElementById("button-add");
    if (btn) {
        sid = selectedRow.cells[0].innerHTML;
        btn.innerHTML = "Update";
        btn.setAttribute("onclick","updateAPIRequest(sid)");
    }
}

function updateAPIRequest(oldsid){
    //data to be sent to the Update request
    newData = getFormData()
    fetch('/student/'+oldsid,{
        method: "PUT",
        body: JSON.stringify(newData),
        headers: {"Content-type": "application/json; charset=UTF-8"}
    }).then(res=>{
        if (res.ok){
            //fill in selected row with updated value
            selectedRow.cells[0].innerHTML = newData.stdid;
            selectedRow.cells[1].innerHTML = newData.fname;
            selectedRow.cells[2].innerHTML = newData.lname;
            selectedRow.cells[3].innerHTML = newData.email;
            //set to previous value
            var btn = document.getElementById("button-add");
            btn.innerHTML = "Add";
            btn.setAttribute("onclick","addStudent()")
            selectedRow = null;

            resetform();
        }else {
            alert("server: update request error.")
        }
    })
}

function deleteStudent(input){
    if (confirm("are you sure to delete")){
        selectedRow = input.parentElement.parentElement;
        sid = selectedRow.cells[0].innerHTML;

        fetch('/student/'+sid, {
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