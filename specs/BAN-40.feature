Feature: Filtro visivo per esito nell'elenco documenti
  La story Jira BAN-40 introduce un menu esito accanto alla ricerca, con stato locale senza backend o persistenza.

  @accessibilita
  Scenario: SC-1 Visualizzazione del filtro per esito nell'interfaccia
    Given l'operatore di back office si trova nella schermata dell'elenco documenti
    When visualizza la barra dei filtri
    Then deve essere visibile un menu a discesa per l'esito posizionato accanto alla barra di ricerca testuale
    And l'opzione selezionata di default deve essere "Tutti"

  @felice
  Scenario: SC-2 Opzioni disponibili nel filtro esito
    Given l'operatore apre il menu a discesa del filtro per esito
    When consulta le opzioni disponibili
    Then le opzioni selezionabili devono essere esattamente "Tutti", "OK", "KO" e "Da verificare"

  @negativo
  Scenario: SC-3 Selezione di un valore non valido
    Given l'operatore interagisce con il filtro per esito
    When tenta di inviare un valore non presente tra quelli previsti
    Then il sistema impedisce la selezione e mantiene l'ultimo stato valido selezionato

  @limite
  Scenario Outline: SC-4 Selezione di ciascuna opzione valida del filtro
    Given l'operatore apre il menu a discesa del filtro per esito
    When seleziona l'opzione "<opzione>"
    Then il filtro deve mostrare l'opzione "<opzione>" come selezionata

    Examples:
      | opzione       |
      | Tutti         |
      | OK            |
      | KO            |
      | Da verificare |

  @accessibilita
  Scenario: SC-5 Accessibilità e leggibilità del filtro per esito
    Given l'operatore si trova nella schermata dell'elenco documenti
    When visualizza il menu a discesa del filtro per esito
    Then il filtro deve avere un'etichetta testuale esplicita associata per gli screen reader
    And la distinzione visiva dello stato selezionato non deve basarsi esclusivamente sul colore ma includere un indicatore testuale o grafico

  @regressione
  Scenario: SC-6 Mantenimento del comportamento della barra di ricerca testuale
    Given l'operatore si trova nella schermata dell'elenco documenti con il filtro per esito visibile
    When inserisce del testo nella barra di ricerca testuale
    Then la barra di ricerca deve consentire l'inserimento del testo senza che l'interazione con il nuovo filtro ne alteri il comportamento esistente
