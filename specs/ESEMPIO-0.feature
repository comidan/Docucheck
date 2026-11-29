Feature: ESEMPIO-0 Esito globale di un estratto conto
  Come operatore dei controlli
  voglio un esito unico per ogni documento
  per vedere subito quali estratti conto richiedono attenzione

  @combinazioni
  Scenario: SC-1 Una regola fallita rende fallito il documento
    Given regole con esiti "ok", "warning" e "failed"
    When calcolo l'esito globale
    Then l'esito globale è "failed"

  @felice
  Scenario: SC-2 Senza regole fallite prevale l'avviso
    Given regole con esiti "ok" e "warning"
    When calcolo l'esito globale
    Then l'esito globale è "warning"

  @limite
  Scenario: SC-3 Un documento senza regole non è valutabile
    Given nessuna regola applicata
    When calcolo l'esito globale
    Then l'esito globale è "not_applicable"
