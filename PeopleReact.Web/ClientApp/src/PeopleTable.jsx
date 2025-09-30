import React from 'react';
import PersonForm from './PersonForm';
import PersonRow from './PersonRow';

class PeopleTable extends React.Component {

    state = {
        person: {
            firstName: '',
            lastName: '',
            age: ''
        },
        people: []
    }

    onFirstNameChange = (e) => {
        this.setState({
            person: {
                ...this.state.person,
                firstName: e.target.value
            }
        });
    }

    onLastNameChange = (e) => {
        this.setState({
            person: {
                ...this.state.person,
                lastName: e.target.value
            }
        });
    }

    onAgeChange = (e) => {
        this.setState({
            person: {
                ...this.state.person,
                age: e.target.value
            }
        });
    }

    onAddClick = () => {
        const copy = [...this.state.people];
        copy.push(this.state.person);
        this.setState({ people: copy, person: { firstName: '', lastName: '', age: '' } });
    }

    onClearClick = () => {
        this.setState({ person: { firstName: '', lastName: '', age: '' }, people: [] });
    }

    displayTable = () => {
        if (!this.state.people.length) {
            return <h1>Add People</h1>;
        }

        const rows = [];
        for (let i = 0; i < this.state.people.length; i++) {
            rows.push(<PersonRow person={this.state.people[i]} />);
        }

        return (
            <table className="table table-hover table-striped table-bordered">
                <thead>
                    <tr>
                        <th>First Name</th>
                        <th>Last Name</th>
                        <th>Age</th>
                    </tr>
                </thead>
                <tbody>
                    {rows}
                </tbody>
            </table>
        );
    }

    render() {
        return (
            <div className="container">
                <PersonForm
                    onFirstNameChange={this.onFirstNameChange}
                    onLastNameChange={this.onLastNameChange}
                    onAgeChange={this.onAgeChange}
                    person={this.state.person}
                    onClearClick={this.onClearClick}
                    onAddClick={this.onAddClick} />

                {this.displayTable()}
            </div>
        )
    }
}

export default PeopleTable;