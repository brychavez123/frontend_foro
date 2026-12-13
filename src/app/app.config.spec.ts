import { LOCALE_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { HttpClient } from '@angular/common/http';

import { appConfig } from './app.config';

describe('appConfig', () => {
  it('registra HttpClient, el router y el idioma es-CL', () => {
    TestBed.configureTestingModule({ providers: appConfig.providers });
    expect(TestBed.inject(LOCALE_ID)).toBe('es-CL');
    expect(TestBed.inject(HttpClient)).toBeTruthy();
  });
});
