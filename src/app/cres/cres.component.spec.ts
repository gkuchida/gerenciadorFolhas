import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CresComponent } from './cres.component';

describe('CresComponent', () => {
  let component: CresComponent;
  let fixture: ComponentFixture<CresComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CresComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CresComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
