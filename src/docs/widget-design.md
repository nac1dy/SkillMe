# Widget-Designvorlage

Diese Datei ist eine interne Designreferenz und keine Nuxt-Seite. Neue Widgets
sollen die gemeinsamen Design-Tokens und Komponentenklassen aus
`app/assets/css/main.css` verwenden.

## Aufbau

- **Karte:** `.widget-card`
- **Kopfbereich:** `.widget-card__header`
- **Titel und Kurzbeschreibung:** `.widget-card__eyebrow`, `.widget-card__title`,
  `.widget-card__description`
- **Inhalt:** `.widget-card__content`, `.widget-card__section-title`,
  `.widget-card__detail`
- **Status und Kategorien:** `.widget-tag`
- **Aktionen:** `.widget-card__footer`, `.widget-button`,
  `.widget-button--primary`

Farben und Hintergründe sollen die zentralen CSS-Variablen wie
`--color-surface`, `--color-text-muted` und `--color-border` nutzen. Flächen,
Steuerelemente und Statusmarkierungen haben eckige Kanten; keine abgerundeten
Ecken verwenden.

## Beispiel

```vue
<article class="widget-card">
  <header class="widget-card__header">
    <div>
      <p class="widget-card__eyebrow">Bereich</p>
      <h2 class="widget-card__title">Widget-Titel</h2>
      <p class="widget-card__description">Kurze Erklärung des Widgets.</p>
    </div>
    <span class="widget-tag">Status</span>
  </header>

  <div class="widget-card__content">
    <section>
      <h3 class="widget-card__section-title">Inhalt</h3>
      <p class="widget-card__detail">Informationen und Widget-Funktion.</p>
    </section>
  </div>

  <footer class="widget-card__footer">
    <button class="widget-button" type="button">Abbrechen</button>
    <button class="widget-button widget-button--primary" type="button">
      Aktion
    </button>
  </footer>
</article>
```

Für interaktive Steuerelemente passende HTML-Elemente und zugängliche Namen
verwenden. Bei Links kann statt `button` ein `NuxtLink` mit denselben
`widget-button`-Klassen eingesetzt werden.
