import sys
import os

sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app.database import engine, Base, SessionLocal
from app.models.template_model import Template
import uuid

# All URLs verified from Imgflip API
TEMPLATES = [
    # --- TECH (classic dev memes) ---
    {"name": "Drake",                    "category": "tech",      "image_url": "https://i.imgflip.com/30b1gx.jpg"},
    {"name": "Distracted Boyfriend",     "category": "tech",      "image_url": "https://i.imgflip.com/1ur9b0.jpg"},
    {"name": "Expanding Brain",          "category": "tech",      "image_url": "https://i.imgflip.com/1jwhww.jpg"},
    {"name": "Two Buttons",              "category": "tech",      "image_url": "https://i.imgflip.com/1g8my4.jpg"},
    {"name": "This Is Fine",             "category": "tech",      "image_url": "https://i.imgflip.com/wxica.jpg"},
    {"name": "Gru's Plan",               "category": "tech",      "image_url": "https://i.imgflip.com/26jxvz.jpg"},
    {"name": "Epic Handshake",           "category": "tech",      "image_url": "https://i.imgflip.com/28j0te.jpg"},
    {"name": "Panik Kalm Panik",         "category": "tech",      "image_url": "https://i.imgflip.com/3qqcim.png"},
    {"name": "Boardroom Suggestion",     "category": "tech",      "image_url": "https://i.imgflip.com/m78d.jpg"},
    {"name": "Roll Safe",                "category": "tech",      "image_url": "https://i.imgflip.com/1h7in3.jpg"},

    # --- AI ---
    {"name": "Surprised Pikachu",        "category": "ai",        "image_url": "https://i.imgflip.com/2kbn1e.jpg"},
    {"name": "Waiting Skeleton",         "category": "ai",        "image_url": "https://i.imgflip.com/2fm6x.jpg"},
    {"name": "Is This A Pigeon",         "category": "ai",        "image_url": "https://i.imgflip.com/1o00in.jpg"},
    {"name": "Ancient Aliens",           "category": "ai",        "image_url": "https://i.imgflip.com/26am.jpg"},
    {"name": "Futurama Fry",             "category": "ai",        "image_url": "https://i.imgflip.com/1bgw.jpg"},
    {"name": "Evil Kermit",              "category": "ai",        "image_url": "https://i.imgflip.com/1e7ql7.jpg"},
    {"name": "Buff Doge vs Cheems",      "category": "ai",        "image_url": "https://i.imgflip.com/43a45p.png"},
    {"name": "Always Has Been",          "category": "ai",        "image_url": "https://i.imgflip.com/46e43q.png"},
    {"name": "They're The Same Picture", "category": "ai",        "image_url": "https://i.imgflip.com/2za3u1.jpg"},
    {"name": "Clown Applying Makeup",    "category": "ai",        "image_url": "https://i.imgflip.com/38el31.jpg"},

    # --- POLITICAL ---
    {"name": "Change My Mind",           "category": "political", "image_url": "https://i.imgflip.com/24y43o.jpg"},
    {"name": "Disaster Girl",            "category": "political", "image_url": "https://i.imgflip.com/23ls.jpg"},
    {"name": "Bernie Asking",            "category": "political", "image_url": "https://i.imgflip.com/3oevdk.jpg"},
    {"name": "Trump Bill Signing",       "category": "political", "image_url": "https://i.imgflip.com/1ii4oc.jpg"},
    {"name": "Left Exit Ramp",           "category": "political", "image_url": "https://i.imgflip.com/22bdq6.jpg"},
    {"name": "American Chopper Argument","category": "political", "image_url": "https://i.imgflip.com/2896ro.jpg"},
    {"name": "Marked Safe From",         "category": "political", "image_url": "https://i.imgflip.com/2odckz.jpg"},
    {"name": "Oprah You Get A",          "category": "political", "image_url": "https://i.imgflip.com/gtj5t.jpg"},
    {"name": "I'm The Captain Now",      "category": "political", "image_url": "https://i.imgflip.com/hlmst.jpg"},
    {"name": "Look At Me",               "category": "political", "image_url": "https://i.imgflip.com/hmt3v.jpg"},

    # --- HEALTH ---
    {"name": "UNO Draw 25 Cards",        "category": "health",    "image_url": "https://i.imgflip.com/3lmzyx.jpg"},
    {"name": "Running Away Balloon",     "category": "health",    "image_url": "https://i.imgflip.com/261o3j.jpg"},
    {"name": "Hide the Pain Harold",     "category": "health",    "image_url": "https://i.imgflip.com/gk5el.jpg"},
    {"name": "Sad Pablo Escobar",        "category": "health",    "image_url": "https://i.imgflip.com/1c1uej.jpg"},
    {"name": "Sleeping Shaq",            "category": "health",    "image_url": "https://i.imgflip.com/1nck6k.jpg"},
    {"name": "Monkey Puppet",            "category": "health",    "image_url": "https://i.imgflip.com/2gnnjh.jpg"},
    {"name": "Soldier Protecting Child", "category": "health",    "image_url": "https://i.imgflip.com/2tzo2k.jpg"},
    {"name": "Types of Headaches",       "category": "health",    "image_url": "https://i.imgflip.com/1yz6z4.jpg"},
    {"name": "Whisper and Goosebumps",   "category": "health",    "image_url": "https://i.imgflip.com/1op9wy.jpg"},
    {"name": "Success Kid",              "category": "health",    "image_url": "https://i.imgflip.com/1bhk.jpg"},

    # --- FOOD ---
    {"name": "Mocking SpongeBob",        "category": "food",      "image_url": "https://i.imgflip.com/1otk96.jpg"},
    {"name": "Y'all Got Any More Of That","category": "food",     "image_url": "https://i.imgflip.com/21uy0f.jpg"},
    {"name": "Tuxedo Winnie The Pooh",   "category": "food",      "image_url": "https://i.imgflip.com/2ybua0.png"},
    {"name": "Squidward Window",         "category": "food",      "image_url": "https://i.imgflip.com/145qvv.jpg"},
    {"name": "Imagination SpongeBob",    "category": "food",      "image_url": "https://i.imgflip.com/3i7p.jpg"},
    {"name": "SpongeBob Ight Imma Head Out","category": "food",   "image_url": "https://i.imgflip.com/392xtu.jpg"},
    {"name": "Grandma Finds Internet",   "category": "food",      "image_url": "https://i.imgflip.com/1bhw.jpg"},
    {"name": "Laughing Leo",             "category": "food",      "image_url": "https://i.imgflip.com/4acd7j.png"},
    {"name": "Trade Offer",              "category": "food",      "image_url": "https://i.imgflip.com/54hjww.jpg"},
    {"name": "Pawn Stars Best I Can Do", "category": "food",      "image_url": "https://i.imgflip.com/19vcz0.jpg"},

    # --- FASHION ---
    {"name": "Woman Yelling At Cat",     "category": "fashion",   "image_url": "https://i.imgflip.com/345v97.jpg"},
    {"name": "Anakin Padme 4 Panel",     "category": "fashion",   "image_url": "https://i.imgflip.com/5c7lwq.png"},
    {"name": "X Everywhere",             "category": "fashion",   "image_url": "https://i.imgflip.com/1ihzfe.jpg"},
    {"name": "Batman Slapping Robin",    "category": "fashion",   "image_url": "https://i.imgflip.com/9ehk.jpg"},
    {"name": "One Does Not Simply",      "category": "fashion",   "image_url": "https://i.imgflip.com/1bij.jpg"},
    {"name": "Bike Fall",                "category": "fashion",   "image_url": "https://i.imgflip.com/1b42wl.jpg"},
    {"name": "Scooby Doo Mask Reveal",   "category": "fashion",   "image_url": "https://i.imgflip.com/2eeunw.jpg"},
    {"name": "Domino Effect",            "category": "fashion",   "image_url": "https://i.imgflip.com/2oo7h0.jpg"},
    {"name": "Three-headed Dragon",      "category": "fashion",   "image_url": "https://i.imgflip.com/33e92f.jpg"},
    {"name": "Flex Tape",                "category": "fashion",   "image_url": "https://i.imgflip.com/2reqtg.png"},
]


def init_db():
    print(">>> Starting database initialization...")
    try:
        print(">>> Creating tables...")
        Base.metadata.create_all(bind=engine)
        print(">>> Tables created successfully.")

        db = SessionLocal()
        try:
            existing_names = {t.name for t in db.query(Template).all()}
            print(f">>> Found {len(existing_names)} existing templates.")

            to_add = [t for t in TEMPLATES if t["name"] not in existing_names]
            if to_add:
                print(f">>> Seeding {len(to_add)} new templates...")
                db.add_all([Template(id=uuid.uuid4(), **t) for t in to_add])
                db.commit()
                print(f">>> Done. Total templates: {len(existing_names) + len(to_add)}")
            else:
                print(">>> All templates already exist.")
        except Exception as e:
            print(f">>> Error during seeding: {e}")
        finally:
            db.close()
    except Exception as e:
        print(f">>> CRITICAL ERROR: {e}")


if __name__ == "__main__":
    init_db()
