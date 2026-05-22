import React, { useEffect, useMemo, useState } from "react";
import "./App.css";

export default function App() {
  const [zadaci, setZadaci] = useState(() => {
    const sacuvaniZadaci = localStorage.getItem("taskflow_zadaci");
    return sacuvaniZadaci ? JSON.parse(sacuvaniZadaci) : [];
  });

  const [tekstZadatka, setTekstZadatka] = useState("");
  const [kategorija, setKategorija] = useState("Fakultet");
  const [prioritet, setPrioritet] = useState("Srednji");
  const [filter, setFilter] = useState("Svi");
  const [greska, setGreska] = useState("");

  useEffect(() => {
    localStorage.setItem("taskflow_zadaci", JSON.stringify(zadaci));
  }, [zadaci]);

  const dodajZadatak = () => {
    if (tekstZadatka.trim() === "") {
      setGreska("Unesite naziv zadatka pre dodavanja.");
      return;
    }

    const noviZadatak = {
      id: Date.now(),
      tekst: tekstZadatka.trim(),
      kategorija,
      prioritet,
      zavrsen: false,
      datumKreiranja: new Date().toLocaleDateString("sr-RS"),
    };

    setZadaci([noviZadatak, ...zadaci]);
    setTekstZadatka("");
    setKategorija("Fakultet");
    setPrioritet("Srednji");
    setGreska("");
  };

  const promeniStatusZadatka = (id) => {
    const azuriraniZadaci = zadaci.map((zadatak) =>
      zadatak.id === id ? { ...zadatak, zavrsen: !zadatak.zavrsen } : zadatak
    );
    setZadaci(azuriraniZadaci);
  };

  const obrisiZadatak = (id) => {
    const filtriraniZadaci = zadaci.filter((zadatak) => zadatak.id !== id);
    setZadaci(filtriraniZadaci);
  };

  const obrisiZavrseneZadatke = () => {
    const aktivniZadaci = zadaci.filter((zadatak) => !zadatak.zavrsen);
    setZadaci(aktivniZadaci);
  };

  const prikazaniZadaci = useMemo(() => {
    if (filter === "Aktivni") {
      return zadaci.filter((zadatak) => !zadatak.zavrsen);
    }

    if (filter === "Završeni") {
      return zadaci.filter((zadatak) => zadatak.zavrsen);
    }

    return zadaci;
  }, [zadaci, filter]);

  const brojZavrsenih = zadaci.filter((zadatak) => zadatak.zavrsen).length;
  const brojAktivnih = zadaci.length - brojZavrsenih;

  return (
    <div className="aplikacija">
      <main className="taskflow-kartica">
        <header className="zaglavlje">
          <h1 className="pulsirajuci-naslov">TaskFlow</h1>
        </header>

        <section className="statistika-mreza">
          <div className="statistika-kartica">
            <span>Ukupno</span>
            <strong>{zadaci.length}</strong>
          </div>
          <div className="statistika-kartica">
            <span>Aktivni</span>
            <strong>{brojAktivnih}</strong>
          </div>
          <div className="statistika-kartica">
            <span>Završeni</span>
            <strong>{brojZavrsenih}</strong>
          </div>
        </section>

        <section className="forma-sekcija">
          <div className="polje-grupa">
            <label>Novi zadatak</label>
            <input
              type="text"
              value={tekstZadatka}
              onChange={(event) => setTekstZadatka(event.target.value)}
              onKeyDown={(event) => event.key === "Enter" && dodajZadatak()}
              placeholder="Na primer: Završiti dokumentaciju za projekat"
            />
            {greska && <p className="poruka-greske">{greska}</p>}
          </div>

          <div className="red-forme">
            <div className="izbor-grupa">
              <label>Kategorija</label>
              <select
                value={kategorija}
                onChange={(event) => setKategorija(event.target.value)}
              >
                <option>Fakultet</option>
                <option>Posao</option>
                <option>Lično</option>
                <option>Ostalo</option>
              </select>
            </div>

            <div className="izbor-grupa">
              <label>Prioritet</label>
              <select
                value={prioritet}
                onChange={(event) => setPrioritet(event.target.value)}
              >
                <option>Nizak</option>
                <option>Srednji</option>
                <option>Visok</option>
              </select>
            </div>

            <button className="glavno-dugme" onClick={dodajZadatak}>
              Dodaj zadatak
            </button>
          </div>
        </section>

        <section className="traka-alata">
          <div className="filter-dugmad">
            {["Svi", "Aktivni", "Završeni"].map((nazivFiltera) => (
              <button
                key={nazivFiltera}
                className={filter === nazivFiltera ? "aktivan-filter" : ""}
                onClick={() => setFilter(nazivFiltera)}
              >
                {nazivFiltera}
              </button>
            ))}
          </div>

          {brojZavrsenih > 0 && (
            <button className="dugme-obrisi-zavrsene" onClick={obrisiZavrseneZadatke}>
              Obriši završene
            </button>
          )}
        </section>

        <section className="lista-zadataka">
          {prikazaniZadaci.length === 0 ? (
            <div className="prazno-stanje">
              <div className="prazna-ikona">✓</div>
              <h2>Nema zadataka za prikaz</h2>
              <p>
                Dodaj novi zadatak ili promeni filter kako bi video postojeće
                obaveze.
              </p>
            </div>
          ) : (
            prikazaniZadaci.map((zadatak) => (
              <article
                key={zadatak.id}
                className={`stavka-zadatka ${zadatak.zavrsen ? "zavrsen" : ""}`}
              >
                <div className="leva-strana-zadatka">
                  <button
                    className="dugme-status"
                    onClick={() => promeniStatusZadatka(zadatak.id)}
                    aria-label="Promeni status zadatka"
                  >
                    {zadatak.zavrsen ? "✓" : ""}
                  </button>

                  <div>
                    <h3>{zadatak.tekst}</h3>
                    <div className="detalji-zadatka">
                      <span>{zadatak.kategorija}</span>
                      <span className={`prioritet ${zadatak.prioritet.toLowerCase()}`}>
                        {zadatak.prioritet} prioritet
                      </span>
                      <span>{zadatak.datumKreiranja}</span>
                    </div>
                  </div>
                </div>

                <button
                  className="dugme-brisanje"
                  onClick={() => obrisiZadatak(zadatak.id)}
                >
                  Obriši
                </button>
              </article>
            ))
          )}
        </section>
      </main>
    </div>
  );
}
