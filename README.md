# 🧘‍♂️ App Meditazione PWA

App minimalista per tracciare le tue sessioni di meditazione quotidiane.

## Cosa fa

- **Timer** circolare da 10 minuti per le sessioni
- **Calendario** mensile per tracciare le sessioni
- **Streak counter** per vedere la tua costanza
- **2 sessioni al giorno** target
- **Storage locale** - i dati non si perdono mai
- **Funziona offline** - nessuna connessione necessaria dopo l'installazione

## Come installarla sul tuo iPhone

### Opzione 1: Deploy su Vercel (consigliato - 2 minuti)

1. Vai su [vercel.com](https://vercel.com) e crea un account gratuito
2. Clicca "Add New" → "Project"
3. Trascina e rilascia tutti i file nella zona di upload
4. Clicca "Deploy"
5. Aspetta 30 secondi - ti darà un URL tipo `meditation-xxx.vercel.app`

### Opzione 2: Deploy su Netlify

1. Vai su [netlify.com](https://netlify.com) e crea un account gratuito
2. Trascina la cartella con i file nella zona "Sites"
3. Aspetta il deploy - ti darà un URL

### Installare come PWA su iPhone

Una volta deployata:

1. Apri Safari e vai all'URL della tua app
2. Tocca il pulsante "Condividi" (quadrato con freccia)
3. Scorri e tocca "Aggiungi alla schermata Home"
4. Dai un nome all'app (es. "Meditazione")
5. Tocca "Aggiungi"

L'icona apparirà sulla home screen come un'app nativa! 🎉

## File necessari

- `index.html` - Pagina principale
- `meditation-app.jsx` - Componente React dell'app
- `manifest.json` - Configurazione PWA
- `service-worker.js` - Per funzionamento offline
- `icon-192.png` e `icon-512.png` - Icone (vedi sotto)

## Creare le icone

Devi creare due icone PNG:
- `icon-192.png` (192x192 pixel)
- `icon-512.png` (512x512 pixel)

Puoi usare un tool online come:
- [favicon.io](https://favicon.io) - crea icone da emoji o testo
- [Canva](https://canva.com) - design personalizzato

Consiglio: usa un'emoji zen come 🧘‍♂️ o 🕉️ su sfondo beige (#f5f1e8)

## Come funziona l'app

**Vista Timer:**
- Premi Play per iniziare la sessione
- Il timer parte da 10 minuti
- Quando finisce, aggiunge automaticamente una sessione al giorno corrente

**Vista Percorso (Calendario):**
- Vedi tutte le tue sessioni
- Clicca su un giorno per aggiungere sessioni manualmente
- 2 pallini = 2 sessioni completate quel giorno
- Statistiche: streak, totale sessioni, giorni 2/2

**Dati:**
- Tutto salvato in localStorage del browser
- Non perdi mai i dati, anche se chiudi l'app
- Nessun account, nessun cloud, tutto locale

## Tecnologie

- React 18
- Lucide Icons
- Service Worker per PWA
- localStorage per persistenza

## Personalizzazioni

Vuoi cambiare la durata del timer? Nel file `meditation-app.jsx` cambia:

```javascript
const [time, setTime] = useState(600); // 600 = 10 minuti
```

In secondi: 300 = 5min, 900 = 15min, 1200 = 20min

## Note

- L'app funziona solo su HTTPS (ecco perché serve Vercel/Netlify)
- Safari su iPhone richiede l'installazione manuale dalla home screen
- I dati restano sul tuo dispositivo, nessun sync tra dispositivi

Buona meditazione! 🕉️
