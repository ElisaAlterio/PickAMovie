# Scheda Dati — Pick A Movie

## 1. Sorgente dei dati
I dati del catalogo provengono da un **Foglio Google** pubblicato sul web in formato **CSV** e letto lato client tramite la libreria **Papa Parse** (caricata da CDN).

## 2. Entità principale: `Film`
Il dataset rappresenta i film disponibili nel catalogo di Netflix Italia selezionati per il progetto.

### Campi (colonne del foglio CSV)

| Campo | Tipo | Obbligatorio | Descrizione | Esempio |
| :--- | :--- | :--- | :--- | :--- |
| `id` | Numero intero | Sì | Identificativo univoco del film | `1` |
| `titolo` | Stringa | Sì | Titolo italiano del film | `Inception` |
| `anno` | Numero intero | Sì | Anno di uscita nelle sale | `2010` |
| `regista` | Stringa (lista `;`) | Sì | Regista o registi del film (separati da `;`) | `Christopher Nolan` |
| `generi` | Stringa (lista `;`) | Sì | Uno o più generi associati (separati da `;`) | `Fantascienza; Azione; Thriller` |
| `fascia_durata` | Stringa | Sì | Categoria di durata per il filtro | `Oltre 2 ore` |
| `descrizione` | Stringa | Sì | Breve sinossi della trama | `Un ladro che ruba segreti attraverso i sogni...` |
| `locandina` | URL | Sì | Indirizzo dell'immagine della locandina (da TMDB) | `https://image.tmdb.org/t/p/w500/...jpg` |
| `alt_locandina` | Stringa | Sì | Testo alternativo descrittivo per l'accessibilità | `Locandina del film Inception` |
| `saga` | Stringa | No | Indica se il film appartiene a una saga (mostra badge) | `Saga` |

## 3. Chiavi e Relazioni
* **Chiave primaria (PK):** `id` (identifica in modo univoco ogni riga del foglio CSV).
* **Relazioni:** il foglio Google è composto da una singola entità tabellare (`Film`). I campi multivalore (`generi` e `regista`) sono normalizzati come stringhe separate da punto e virgola (`;`) e suddivisi in array tramite JavaScript al caricamento. Inoltre, il campo `titolo` funge da chiave di ricerca per interrogare l'API esterna di **Wikidata** e recuperare informazioni aggiuntive (es. cast/attori).

## 4. Quantità
Il dataset contiene **100 record** (100 film), distribuiti su più generi e fasce di durata.

## 5. Aggiornamento dei dati
* **Chi aggiorna:** l'autrice del progetto.
* **Come:** modificando, aggiungendo o rimuovendo righe direttamente nel Foglio Google condiviso. Poiché il foglio è pubblicato sul web come CSV, le modifiche vengono recepite automaticamente dal sito al successivo caricamento della pagina senza dover intervenire sul codice sorgente o effettuare nuovi commit.

## 6. Utilizzo nelle pagine del sito
* **`generi.html`:** legge `generi` per raggruppare i film nei rispettivi pannelli a fisarmonica e mostra `locandina`, `alt_locandina`, `titolo`, `anno`, `regista`, `descrizione` ed eventuale badge `saga`.
* **`durata.html`:** legge `fascia_durata` per suddividere i film in base al tempo a disposizione e renderizza le stesse card informative.
* **`consigliati.html`:** mostra il catalogo per la scelta iniziale e utilizza `regista`, `generi`, `fascia_durata`, `anno` e `descrizione` per calcolare un punteggio di affinità (*Content-Based Filtering*) e proporre i 5 film più simili, affiancati dai dati esterni recuperati da Wikidata.

## 7. Schema entità (Mermaid)

```mermaid
erDiagram
    FILM {
        int id PK
        string titolo
        int anno
        string regista
        string generi
        string fascia_durata
        string descrizione
        string locandina
        string alt_locandina
        string saga
    }