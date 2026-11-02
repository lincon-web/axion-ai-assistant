from Backend.App.database import Base, engine
from Backend.App import models


def initialize_database():
    try:
        print("REGISTERED TABLES:", Base.metadata.tables.keys())

        Base.metadata.create_all(bind=engine)

        print("\nAXION DATABASE CONNECTED!")
        print("CONVERSATIONS TABLE CREATED!")
        print("MESSAGES TABLE CREATED!")

    except Exception as e:
        print("DATABASE INITIALIZATION FAILED:")
        print(e)


if __name__ == "__main__":
    initialize_database()