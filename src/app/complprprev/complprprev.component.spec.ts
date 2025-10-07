import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ComplprprevComponent } from './complprprev.component';

describe('ComplprprevComponent', () => {
  let component: ComplprprevComponent;
  let fixture: ComponentFixture<ComplprprevComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ComplprprevComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ComplprprevComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
