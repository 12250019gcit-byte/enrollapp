window.onload = function () {
    // request to get all students
    fetch('/student/all')
        .then(response => response.text())
        .then(data => getStudents(JSON.parse(data)))
        .catch(console.error);

    // get all courses
    fetch('/course/all')
        .then(response => response.text())
        .then(data => getCourses(JSON.parse(data)))
        .catch(console.error);

    // get all enrollments
    fetch('/enrolls')
        .then(response => response.text())
        .then(data => getAllEnroll(JSON.parse(data)))
        .catch(console.error);
}

function resetFields() { 
    document.getElementById("sid").value = ""; 
    document.getElementById("cid").value = ""; 
}

function addEnroll() {
    var _data = {
        stdid: parseInt(document.getElementById("sid").value),
        cid: document.getElementById("cid").value,
    };

    var sid = _data.stdid;
    var cid = _data.cid;

    if (isNaN(sid) || cid === "") {
        alert("Select valid data");
        return;
    }

    fetch('/enroll', {
        method: "POST",
        body: JSON.stringify(_data),
        headers: { "Content-type": "application/json; charset=UTF-8" }
    })
    .then(response => {
        if (response.ok) {
            return fetch('/enroll/' + sid + '/' + cid);
        }
        return response.text().then(err => Promise.reject(err));
    })
    .then(response => response.text())
    .then(data => getEnrolled(JSON.parse(data)))
    .catch(e => {
        if (typeof e === "string" && (e.includes("Forbidden") || e.includes("duplicate"))) {
            alert("Duplicate entry!");
        } else {
            console.error("Enroll failed:", e);
            alert("Enroll failed: " + e);
        }
    });

    resetFields();
}

function getStudents(allStudents) {
    const students = [];
    allStudents.forEach(stud => {
        students.push(stud.stdid);
    });

    var select = document.getElementById("sid");
    for (var i = 0; i < students.length; i++) {
        var sid = students[i];
        var option = document.createElement("option");
        option.textContent = sid;
        option.value = sid;
        select.appendChild(option);
    }
}

function getCourses(allCourses) {
    const courses = [];
    allCourses.forEach(course => {
        courses.push(course.cid);
    });

    let option = "";
    for (let i = 0; i < courses.length; i++) {
        option += '<option value="' + courses[i] + '">' + courses[i] + '</option>';
    }

    document.getElementById("cid").innerHTML = option;
}

function getEnrolled(enrolled) {
    showTable(enrolled);
}

function showTable(enrolled) {
    var table = document.getElementById("myTable");
    var row = table.insertRow(table.length);

    var td = [];
    for (var i = 0; i < table.rows[0].cells.length; i++) {
        td[i] = row.insertCell(i);
    }

    td[0].innerHTML = enrolled.stdid;
    td[1].innerHTML = enrolled.cid;
    td[2].innerHTML = enrolled.date.split("T")[0];
    td[3].innerHTML = '<input type="button" onclick="deleteEnroll(this)" value="Delete" id="button-1">';
}

function getAllEnroll(allenroll) {
    allenroll.forEach(enroll => {
        showTable(enroll);
    });
}

const deleteEnroll = async (r) => {
    if (confirm('Are you sure you want to DELETE this?')) {
        let selectedRow = r.parentElement.parentElement;
        let sid = selectedRow.cells[0].innerHTML;
        let cid = selectedRow.cells[1].innerHTML;

        fetch('/enroll/' + sid + "/" + cid, {
            method: "DELETE",
            headers: { "Content-type": "application/json; charset=UTF-8" }
        })
        .then(response => {
            if (response.ok) {
                let rowIndex = selectedRow.rowIndex;
                if (rowIndex > 0) {
                    document.getElementById("myTable").deleteRow(rowIndex);
                }
            }
        });
    }
}
