import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PaetjComponent } from './paetj.component';

describe('PaetjComponent', () => {
  let component: PaetjComponent;
  let fixture: ComponentFixture<PaetjComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PaetjComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PaetjComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
