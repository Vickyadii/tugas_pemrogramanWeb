// Contoh Class dasar untuk Karakter Game
class Karakter {
  constructor(nama, darah) {
    this.nama = nama;   // Properti
    this.darah = darah; // Properti
  }

  // Method (Aksi yang bisa dilakukan)
  serang() {
    return `${this.nama} melakukan serangan!`;
  }
}