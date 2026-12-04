Feature: BAN-49 Storico delle modifiche manuali nel dettaglio documento
  L'auditor consulta le modifiche manuali dalla più recente alla più vecchia. Fonte: story BAN-49.

  @felice
  Scenario: SC-9 Visualizzazione dello storico modifiche nel dettaglio documento
    Given esiste una modifica manuale registrata per il documento
    When l'auditor accede al dettaglio del documento
    Then la sezione mostra data e ora, operatore, esiti e motivazione completa

  @limite
  Scenario: SC-10 Ordinamento cronologico di modifiche multiple
    Given il documento ha tre modifiche manuali in tempi diversi
    When l'auditor visualizza lo storico
    Then le modifiche sono ordinate dalla più recente alla più vecchia

  @negativo
  Scenario: SC-11 Documento senza modifiche manuali
    Given il documento non ha modifiche manuali
    When l'auditor visualizza lo storico
    Then la sezione mostra il messaggio di storico vuoto

  @limite
  Scenario Outline: SC-12 Valori limite per la lunghezza del testo libero della motivazione
    Given una modifica manuale ha un testo libero di <lunghezza> caratteri
    When l'auditor visualizza lo storico
    Then il testo libero completo è visibile senza troncamenti

    Examples:
      | lunghezza |
      | 0         |
      | 1         |
      | 255       |
      | 1000      |

  @negativo
  Scenario: SC-13 Visualizzazione con dati dell'autore mancanti o non più attivi
    Given una modifica manuale ha un autore non disponibile
    When l'auditor visualizza lo storico
    Then l'operatore è indicato come N/D e gli altri dati sono visibili

  @combinazioni
  Scenario Outline: SC-14 Combinazioni di transizioni di esito diverse
    Given una modifica ha esito precedente "<esito_prec>" ed esito nuovo "<esito_nuovo>"
    When l'auditor visualizza lo storico
    Then la riga mostra esattamente "<esito_prec>" e "<esito_nuovo>"

    Examples:
      | esito_prec   | esito_nuovo  |
      | Approvato    | Respinto     |
      | Respinto     | In Revisione |
      | Iniziale     | Approvato    |

  @accessibilita
  Scenario: SC-15 Accessibilità visiva delle transizioni di esito nello storico
    Given esiste una modifica manuale registrata per il documento
    When l'auditor visualizza lo storico
    Then le intestazioni identificano esplicitamente esito precedente ed esito nuovo

  @regressione
  Scenario: SC-16 Integrità dei dati del documento principale dopo la visualizzazione dello storico
    Given il documento ha tre modifiche manuali in tempi diversi
    When l'auditor accede al dettaglio del documento
    Then i dati principali e lo stato corrente restano invariati
