import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CmeivComponent } from './cmeiv.component';

describe('CmeivComponent', () => {
  let component: CmeivComponent;
  let fixture: ComponentFixture<CmeivComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CmeivComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CmeivComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
