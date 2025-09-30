 import React from 'react';

 class PersonRow extends React.Component {
     render() { 
         const { person } = this.props;
         const rowClass = person.age > 65 ? 'table-danger' : '';
         return (
             <tr className={rowClass}>
               <td>{this.props.person.firstName}</td>
                 <td>{this.props.person.lastName}</td>
                 <td>{this.props.person.age}</td>
             </tr>
         );
     }
 }

 export default PersonRow;
