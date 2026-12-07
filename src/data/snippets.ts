// Illustrative code shown beside the copy as decoration. None of it is real project code,
// and each block is labelled "illustrative" on the page. Keyed by role slug (see roles.ts).

export type SnippetLang = 'apex' | 'js' | 'html' | 'python' | 'sh' | 'yaml';

export interface Snippet {
  lang: SnippetLang;
  /** Accessible name for the scrollable code region. */
  label: string;
  code: string;
}

export const snippets: Record<string, Snippet[]> = {
  'hargreaves-lansdown': [
    {
      lang: 'apex',
      label: 'Illustrative Apex: an outbound request and an inbound REST resource',
      code: `
public with sharing class IntegrationFramework {

  // outbound: one way to call out, whatever the system
  public static HttpResponse send(Request r) {
    HttpRequest req = new HttpRequest();
    req.setEndpoint('callout:' + r.target + r.path);
    req.setMethod(r.verb); // GET, POST, PUT, PATCH, DELETE
    if (r.body != null) {
      req.setBody(JSON.serialize(r.body));
    }
    HttpResponse res = new Http().send(req);
    return ErrorPolicy.check(res);
  }
}

// inbound: the same framework, the other direction
@RestResource(urlMapping='/v1/records/*')
global with sharing class RecordsResource {

  @HttpGet
  global static void doGet() {
    Inbound.handle(RestContext.request);
  }

  @HttpPost
  global static void doPost() {
    Inbound.handle(RestContext.request);
  }
}`,
    },
    {
      lang: 'apex',
      label: 'Illustrative Apex: a Controller, a Service and a Selector class',
      code: `
// Controller: thin. Takes the call, hands it on.
public with sharing class CaseController {
  @AuraEnabled(cacheable=true)
  public static List<Case> openCases(Id accountId) {
    return CaseService.openFor(accountId);
  }
}

// Service: the logic lives here, and only here.
public with sharing class CaseService {
  public static List<Case> openFor(Id accountId) {
    return new CaseSelector().openByAccount(accountId);
  }
}

// Selector: the one place that talks to data.
public inherited sharing class CaseSelector {
  public List<Case> openByAccount(Id accountId) {
    return [
      SELECT Id, Subject, Status
      FROM Case
      WHERE AccountId = :accountId AND IsClosed = false
      WITH USER_MODE
    ];
  }
}`,
    },
  ],
  'certinia-engineering-team-leader': [
    {
      lang: 'apex',
      label: 'Illustrative Apex: a Queueable job that chains itself',
      code: `
public class MatchJob implements Queueable {
  private final List<Id> workItems;
  private final Integer cursor;

  public MatchJob(List<Id> workItems, Integer cursor) {
    this.workItems = workItems;
    this.cursor = cursor;
  }

  public void execute(QueueableContext ctx) {
    Integer stop = Math.min(cursor + 200, workItems.size());
    Matcher.run(Slice.of(workItems, cursor, stop));

    // chain the next slice while there is headroom
    Boolean more = stop < workItems.size();
    if (more && AsyncManager.hasCapacity()) {
      System.enqueueJob(new MatchJob(workItems, stop));
    }
  }
}`,
    },
  ],
  'certinia-software-engineer': [
    {
      lang: 'js',
      label: 'Illustrative JavaScript: a Lightning Web Component with a wire adapter',
      code: `
import { LightningElement, api, wire } from 'lwc';
import search from '@salesforce/apex/SkillController.search';

export default class SkillPicker extends LightningElement {
  @api label;
  @api resourceId;
  term = '';

  @wire(search, { resourceId: '$resourceId', term: '$term' })
  results;

  handleInput(event) {
    const value = event.target.value;
    window.clearTimeout(this.delay);
    this.delay = window.setTimeout(() => {
      this.term = value; // debounced, then cached by the wire
    }, 300);
  }
}`,
    },
    {
      lang: 'html',
      label: 'Illustrative component template',
      code: `
<template>
  <lightning-input type="search" label={label}
    oninput={handleInput}></lightning-input>
  <ul role="listbox" aria-label={label}>
    <template for:each={results.data} for:item="row">
      <li key={row.Id} role="option">{row.Name}</li>
    </template>
  </ul>
</template>`,
    },
  ],
  'certinia-associate-software-engineer': [
    {
      lang: 'apex',
      label: 'Illustrative Apex: a unit test',
      code: `
@IsTest
private class FeatureTest {

  @IsTest
  static void shipsBeforeTheDeadline() {
    Feature__c feature = TestData.customerCriticalFeature();

    Test.startTest();
    FeatureService.release(feature.Id);
    Test.stopTest();

    Assert.isTrue(FeatureSelector.byId(feature.Id).Live__c);
  }
}`,
    },
  ],
  'otb-vendors': [
    {
      lang: 'python',
      label: 'Illustrative Python: a small Flask backend',
      code: `
from flask import Flask, jsonify, request

app = Flask(__name__)


@app.get('/status')
def status():
    # monitoring: is the machine healthy?
    return jsonify(machine.health())


@app.post('/payments')
def pay():
    try:
        receipt = payments.take(request.get_json())
    except PaymentError as err:
        # error handling: say what went wrong, vend nothing
        return jsonify(error=str(err)), 402
    return jsonify(receipt), 201`,
    },
  ],
};
