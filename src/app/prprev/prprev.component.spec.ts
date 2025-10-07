import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PrprevComponent } from './prprev.component';

describe('PrprevComponent', () => {
  let component: PrprevComponent;
  let fixture: ComponentFixture<PrprevComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PrprevComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PrprevComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
