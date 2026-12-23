import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SubcontractPage } from './subcontract.page';

describe('SubcontractPage', () => {
  let component: SubcontractPage;
  let fixture: ComponentFixture<SubcontractPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(SubcontractPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
