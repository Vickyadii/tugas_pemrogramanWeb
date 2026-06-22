// Mage adalah anak (Child) dari Karakter (Parent)
class Mage extends Karakter {
  constructor(nama, darah, mana) {
    super(nama, darah); // Memanggil constructor milik Karakter
    this.mana = mana;   // Properti unik khusus Mage
  }

  // Method unik khusus Mage
  gunakanSihir() {
    return `${this.nama} mengeluarkan sihir! Mana berkurang.`;
  }
}

// Membuat Instance dari Mage
const playerMage = new Mage("Aurora", 70, 150);
console.log(playerMage.serang());        // Bisa panggil method induk: Aurora melakukan serangan!
console.log(playerMage.gunakanSihir());   // Bisa panggil method sendiri: Aurora mengeluarkan sihir!