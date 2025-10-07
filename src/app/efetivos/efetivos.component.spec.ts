import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EfetivosComponent } from './efetivos.component';

describe('EfetivosComponent', () => {
  let component: EfetivosComponent;
  let fixture: ComponentFixture<EfetivosComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EfetivosComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EfetivosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
