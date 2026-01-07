import { LightningElement, wire } from 'lwc';
import getMyLeaves from '@salesforce/apex/LeaveRequstController.getMyLeaves';
import Leave_Obj from '@salesforce/schema/LeaveRequest__c';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';
import Id from '@salesforce/user/Id';
import { refreshApex } from "@salesforce/apex";
const COLUMNS =[
    {label : 'Request Id', fieldName : 'Name', cellAttributes : {class : { fieldName : 'cellClass'}}},
    {label : 'From Date', fieldName : 'From_Date__c', cellAttributes : {class : { fieldName : 'cellClass'}}},
    {label : 'To Date', fieldName : 'To_Date__c', cellAttributes : {class : { fieldName : 'cellClass'}}},
    {label : 'Reason', fieldName : 'Reason__c', cellAttributes : {class : { fieldName : 'cellClass'}}},
    {label : 'Status', fieldName : 'Status__c', cellAttributes : {class : { fieldName : 'cellClass'}}},
    {label : 'Manager Comment', fieldName : 'Manager_Comment__c', cellAttributes : {class : { fieldName : 'cellClass'}}},
    {
        type:'button', typeAttributes:{
            label : 'Edit',
            name : 'Edit',
            title : 'Edit',
            value :'edit',
            disabled : { fieldName : 'isEditDisabled'}
        }, cellAttributes : {class : { fieldName : 'cellClass'}}
    }
];
export default class MyLeaves extends LightningElement {
    columns = COLUMNS;
    myLeaves = [];z
    leaves;
    showModalPopup = false;
    objectApiName = Leave_Obj;
    recordId = '';
    currentLogInUser = Id;

    @wire(getMyLeaves)
    wireddata(result){
        this.leaves = result;
        if(result.data)
        {
            this.myLeaves = result.data.map(a=>({
                ...a,
                cellClass : a.Status__c == 'Approved' ? 'slds-theme_success' : a.Status__c == 'Rejected' ? 'slds-theme_warning' : '',
                isEditDisabled : !(a.Status__c == 'Pending' || !a.Status__c)
                
            }));
        }
        if(result.error)
        {
            console.log('error Occurred while fetching My Leaves :',error);
        }
    }

    newRequestClickHandler()
    {
        this.showModalPopup = true;
        this.recordId = '';
    }

    rowActionHandler(event)
    {
        this.showModalPopup = true;
        this.recordId = event.detail.row.Id;
    }

    get norecordsfound()
    {
        return this.myLeaves.length == 0;
    }

     popupClostHandler()
    {
        this.showModalPopup = false;
    }

    successHandler()
    {
        this.showModalPopup = false;
        this.showToast('Data Saved Successfully', 'success', 'success');
        refreshApex(this.leaves);

    }

    submitHandler(event)
    {
        event.preventDefault();
        const fields = {...event.detail.fields};
        if(new Date(fields.From_Date__c) > new Date(fields.To_Date__c)){
            this.showToast('From Date should not be greater then To date', 'Error', 'error');
        }
        else if(new Date() > new Date(fields.From_Date__c))
        {
            this.showToast('From date should not be less thean Today', 'Error', 'error');
        }
        else{
            this.refs.leaveRequestForm.submit(fields);
        }
    }


    showToast(message, title, variant)
    {
        const eve = new ShowToastEvent({
            title, message, variant
        });
        this.dispatchEvent(eve);
    }    
}