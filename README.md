# Portfolio di Mattia Rebonato

Portfolio statico bilingue in HTML, CSS e JavaScript con moduli ES. Tutti gli elementi visivi e i font sono distribuiti con il sito. Il browser carica i file dalla stessa origine, anche quando il portfolio è pubblicato nella sottocartella di un repository.

## Anteprima locale

Dalla cartella che contiene `index.html`, avvia un server statico con Python.

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Apri [l’anteprima locale](http://127.0.0.1:8000/). Il caricamento dei moduli JavaScript e dei dizionari JSON richiede HTTP o HTTPS. Per terminare l’anteprima premi `Ctrl+C`.

## Personalizzazione

| Contenuto | Dove modificarlo |
| --- | --- |
| Foto | Salva una foto quadrata in `assets/profile.jpg`. In `js/content.js` imposta `profilePhoto` a `'./assets/profile.jpg'`. Il valore vuoto mostra le iniziali MR. |
| Bio e testi | Modifica `bioLead` per la frase introduttiva e `bio` per il racconto in `i18n/it.json` e `i18n/en.json`. Mantieni le stesse chiavi in entrambe le lingue. |
| Social | Inserisci gli URL reali in `socials`, in `js/content.js`. Ogni valore aggiorna entrambe le posizioni del link. Il valore `#` presenta il link come segnaposto. |
| Progetti | La vetrina è disattivata. Per riaprirla, sostituisci gli esempi con i tuoi lavori e imposta `showProjects = true` in `js/content.js`. Con l’array vuoto la sezione resta nascosta. Modifica l’array `projects` in `js/content.js`. Ogni voce indica immagine, tag, repository, demo e chiavi dei testi tradotti. Per aggiungere una scheda, duplica una voce con un ID univoco e aggiungi i nuovi testi ai due dizionari. I filtri si aggiornano dai tag presenti. |
| Competenze | Modifica l’array `skills` nello stesso file. Aggiungi le traduzioni per nome e descrizione. |
| Formazione | Aggiungi una voce `li` alla timeline in `index.html` e collega i suoi testi ai dizionari con `data-i18n`. |
| Email | Aggiorna il collegamento e il testo dell’indirizzo nella sezione contatti di `index.html`, insieme al campo `email` del JSON-LD. Il pulsante di copia legge l’indirizzo visibile. |

I commenti `TODO: sostituisci` segnalano i contenuti da personalizzare. I JSON usano una proprietà descrittiva `_todo` per conservare la sintassi valida.

## Pubblicazione su GitHub Pages

1. Carica i file nel branch `main` del repository, con `index.html` e `.nojekyll` nella radice. Includi le cartelle `assets/`, `css/`, `js/` e `i18n/`.
2. Sostituisci `https://example.org/portfolio/` con l’URL pubblico definitivo in `index.html`, `sitemap.xml` e `robots.txt`. Per un sito di progetto il formato è `https://USERNAME.github.io/REPOSITORY/`. Conserva la barra finale. I metadati social e la sitemap richiedono URL assoluti anche per i crawler che leggono soltanto l’HTML iniziale.
3. Apri **Settings → Pages**. In **Build and deployment**, seleziona **Deploy from a branch**, scegli **main** e **/(root)**, quindi premi **Save**.
4. Quando GitHub completa il deploy, apri **Visit site**. I push successivi su `main` aggiornano il sito.

Gli asset usano percorsi relativi. Il canonical si risolve rispetto alla cartella di pubblicazione. Per un dominio personalizzato usa il suo URL anche nei metadati. I crawler leggono `robots.txt` alla radice del dominio. Su un dominio GitHub Pages condiviso fra più repository, puoi indicare la sitemap di questo progetto nel `robots.txt` del sito radice.

[Documentazione ufficiale di GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Struttura

- `index.html` contiene la pagina, i landmark e i metadati.
- `css/style.css` definisce temi, tipografia, layout e stati di interazione.
- `js/content.js` raccoglie i dati modificabili. `js/main.js` gestisce lingua, tema, progetti e contatti. `js/motion.js` gestisce scroll e animazioni.
- `i18n/` contiene i dizionari italiano e inglese. Al primo accesso viene usata la lingua supportata del browser, con l’italiano come fallback. Le scelte di lingua e tema si conservano nel browser.
- `assets/` contiene le illustrazioni, le icone e la card social da 1200 × 630 pixel. `assets/fonts/` contiene Inter e Space Grotesk da Google Fonts con le rispettive licenze SIL Open Font License.

## Verifica dopo il deploy

Esegui Lighthouse sull’URL HTTPS pubblico in modalità mobile e desktop. I punteggi dipendono anche dalla compressione, dalla cache e dai contenuti caricati. Prova cambio lingua e tema, navigazione e copia dell’email. Quando abiliti la vetrina, verifica anche i filtri e le schede progetto da tastiera. L’impostazione di sistema per il movimento ridotto disattiva gli effetti animati.

