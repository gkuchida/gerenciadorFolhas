import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DecimoEfetivosComponent } from './decimo-efetivos.component';

describe('DecimoEfetivosComponent', () => {
  let component: DecimoEfetivosComponent;
  let fixture: ComponentFixture<DecimoEfetivosComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DecimoEfetivosComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DecimoEfetivosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
