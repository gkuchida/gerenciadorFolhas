import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ComplefetivosComponent } from './complefetivos.component';

describe('ComplefetivosComponent', () => {
  let component: ComplefetivosComponent;
  let fixture: ComponentFixture<ComplefetivosComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ComplefetivosComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ComplefetivosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
