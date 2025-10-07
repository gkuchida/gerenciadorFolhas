import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DecimoInativosComponent } from './decimo-inativos.component';

describe('DecimoInativosComponent', () => {
  let component: DecimoInativosComponent;
  let fixture: ComponentFixture<DecimoInativosComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DecimoInativosComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DecimoInativosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
