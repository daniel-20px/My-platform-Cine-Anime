import React from "react";
import '../App'

function Menu() {
  

  return (
    <div className="Menu-pai">
      <div className="Menu-secury">
        <ul className="Menu-ul">
          <li className="li-menu"><a className="amenu" href="#home">Home</a></li>
          <li className="li-menu"><a className="amenu" href="#contact">Contact</a></li>
          <li className="li-menu"><a className="amenu" href="#services">Services</a></li>
          <li className="li-menu"><a className="amenu" href="#link4">-----</a></li>
          <li className="li-menu"><a className="amenu" href="#link5">------</a></li>
        </ul>
      </div>
    </div>
  );
}

export default Menu;
