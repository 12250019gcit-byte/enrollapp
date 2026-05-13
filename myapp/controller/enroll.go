package controller

import (
	"database/sql"
	"encoding/json"
	"myapp/model"
	"myapp/utils/date"
	"myapp/utils/httpResp"
	"net/http"
	"strconv"
	"strings"

	"github.com/gorilla/mux"
)

func Enroll(w http.ResponseWriter, r *http.Request) {
	var e model.Enroll
	decoder := json.NewDecoder(r.Body)
	if err := decoder.Decode(&e); err != nil {
		httpResp.ResponseWithError(w, http.StatusBadRequest, err.Error())
		return
	}
	defer r.Body.Close()
	// fmt.Println(e)
	e.Date_enrolled = date.GetDate()
	// fmt.Println(e)
	saveErr := e.EnrollStud()
	if saveErr != nil {
		if strings.Contains(saveErr.Error(), "duplicate key") {
			httpResp.ResponseWithError(w, http.StatusForbidden, "duplicate keys")
			return
		} else {
			httpResp.ResponseWithError(w, http.StatusInternalServerError, saveErr.Error())
			return
		}
	}
	//no error
	httpResp.ResponseWithJson(w, http.StatusCreated, map[string]string{"status": "enrolled"})
}

func GetEnroll(w http.ResponseWriter, r *http.Request) {
	//getting url parameters
	sid := mux.Vars(r)["sid"]
	cid := mux.Vars(r)["cid"]
	//get string sid to int type
	stdid, _ := strconv.ParseInt(sid, 10, 64) //base 10 means its an integer

	e := model.Enroll{StdId: stdid, CourseId: cid}
	getErr := e.Get()
	if getErr != nil {
		switch getErr {
		case sql.ErrNoRows:
			httpResp.ResponseWithError(w, http.StatusNotFound, "no such enrollments")
		default:
			httpResp.ResponseWithError(w, http.StatusInternalServerError, getErr.Error())
		}
		return
	}
	httpResp.ResponseWithJson(w, http.StatusOK, e)
}

func GetEnrolls(w http.ResponseWriter, r *http.Request) {
	enrolls, getErr := model.GetAllEnrolls()
	if getErr != nil {
		httpResp.ResponseWithError(w, http.StatusBadRequest, getErr.Error())
		return
	}
	httpResp.ResponseWithJson(w, http.StatusOK, enrolls)
}

func DeleteEnroll(w http.ResponseWriter, r *http.Request) {
	sid := mux.Vars(r)["sid"]
	cid := mux.Vars(r)["cid"]

	stdid, _ := strconv.ParseInt(sid, 10, 64)

	e := model.Enroll{StdId: stdid, CourseId: cid}

	if err := e.Delete(); err != nil {
		httpResp.ResponseWithError(w, http.StatusBadRequest, err.Error())
		return
	}

	httpResp.ResponseWithJson(w, http.StatusOK, map[string]string{"status": "deleted"})
}
