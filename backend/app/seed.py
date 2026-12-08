from passlib.context import CryptContext

from .database import SessionLocal
from .models import Role, User

from getpass import getpass

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


def hash_password(password: str):
    return pwd_context.hash(password)


def seed_data():
    db = SessionLocal()

    try:
        admin_role = db.query(Role).filter(Role.name == "Admin").first()
        user_role = db.query(Role).filter(Role.name == "User").first()

        if not admin_role:
            admin_role = Role(name="Admin")
            db.add(admin_role)
            db.commit()
            db.refresh(admin_role)

        if not user_role:
            user_role = Role(name="User")
            db.add(user_role)
            db.commit()
            db.refresh(user_role)

        admin_user = db.query(User).filter(User.email == "admin@gmail.com").first()
        normal_user = db.query(User).filter(User.email == "user@gmail.com").first()

        if not admin_user:
            admin_user = User(
                name="Admin",
                email="admin@gmail.com",
                password=hash_password(getpass("Enter admin password: ")),
                role_id=admin_role.id
            )
            db.add(admin_user)

        if not normal_user:
            normal_user = User(
                name="User",
                email="user@gmail.com",
                password=hash_password(getpass("Enter user password: ")),
                role_id=user_role.id
            )
            db.add(normal_user)

        db.commit()
        print("Seed data inserted successfully")

    except Exception as error:
        print("Error while inserting seed data:", error)

    finally:
        db.close()


if __name__ == "__main__":
    seed_data()