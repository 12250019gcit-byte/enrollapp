package postgres

import (
	"database/sql"
	"fmt"
	"log"
	_"github.com/lib/pq"
)

// db details
const (
	postgres_host     = "dpg-d7tb6hegvqtc73fu7qpg-a.singapore-postgres.render.com"
	postgres_port     = 5432
	postgres_user     = "postgres_admin"
	postgres_password = "LcDvU41Auqm3YvxnA3d60wdVJN9OCOzD"
	postgres_dbname   = "my_db_lufy"
)

var Db *sql.DB

func init() {
	//creating a database connection string
	db_info := fmt.Sprintf("host=%s port=%d user=%s password=%s dbname=%s sslmode=require",
		postgres_host, postgres_port, postgres_user, postgres_password, postgres_dbname)
	// fmt.Println(db_info)
	var err error 
	Db, err = sql.Open("postgres",db_info)
	//error handeling
	if err!=nil {
		panic(err)
	}else{
		log.Println("Database successfully connected")
	}
}

