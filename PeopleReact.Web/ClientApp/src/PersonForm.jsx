import React from 'react';

class PersonForm extends React.Component {

    render() {
        return (
            <div className="container">
                <div className="row bg-light p-4 rounded mb-3">
                    <div className="col-md-3">
                        <input type="text" placeholder="First Name" onChange={this.props.onFirstNameChange} value={this.props.person.firstName} />
                    </div>
                    <div className="col-md-3">
                        <input type="text" placeholder="Last Name" onChange={this.props.onLastNameChange} value={this.props.person.lastName} />
                    </div>
                    <div className="col-md-3">
                        <input type="text" placeholder="Age" onChange={this.props.onAgeChange} value={this.props.person.age} />
                    </div>
                    <div className="col-md-1">
                        <button className="btn btn-primary" onClick={this.props.onAddClick}>Add</button>
                    </div>
                    <div className="col-md-2">
                        <button className="btn btn-warning ml-3" onClick={this.props.onClearClick}>Clear All</button>
                    </div>
                </div>
            </div>
        );
    }
}

export default PersonForm;