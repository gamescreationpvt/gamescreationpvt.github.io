# Games Creation website

## GitHub par lagana
1. ZIP extract karein. ZIP khud upload nahi karni, andar ki files karni hain.
2. GitHub par naya **Public** repository banayein. Naam `USERNAME.github.io` rakhein (USERNAME = aap ka GitHub username).
3. **Add file > Upload files** mein saari files aur `assets` folder drag karein, phir **Commit changes**.
4. **Settings > Pages > Deploy from a branch > main > / (root) > Save**.
5. Kuch minute baad site khul jaye gi:
   - Website: `https://USERNAME.github.io/`
   - Privacy Policy: `https://USERNAME.github.io/privacy.html`
   - Terms: `https://USERNAME.github.io/terms.html`

Repository ka naam kuch aur ho to link `https://USERNAME.github.io/REPO/` hoga. AdMob ki `app-ads.txt` file domain ke root par chahiye hoti hai, is liye `USERNAME.github.io` wala naam behtar hai.

## Kya cheez kahan badalni hai
| Kaam | File |
|---|---|
| Game add ya delete, phone, social links | `content.js` |
| Home page ka text | `index.html` |
| Privacy Policy | `privacy.html` |
| Terms & Conditions | `terms.html` |
| Colors | `style.css` ki shuru wali lines |
| Logo | `assets/logo.svg` aur `assets/logo-512.png` |

## Game add karna
Tasveer `assets/games/` mein upload karein, phir `content.js` mein `games: [` ke neeche ye likhein:

```js
{
  title: "Your Game Title",
  category: "Driving",
  description: "One or two lines about the game.",
  image: "assets/games/your-game.jpg",
  playLink: "https://play.google.com/store/apps/details?id=YOUR.PACKAGE.NAME"
},
```
