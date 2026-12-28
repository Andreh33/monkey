import { DGT_REGISTRATION_PRICE, DGT_REGISTRATION_URL } from "@/lib/dgt-registration";
import { Barlow } from "next/font/google";
import { InsuranceQuote } from "./InsuranceQuote";
import "./partner-services.css";

const barlow = Barlow({
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
  display: "swap",
  variable: "--tm-barlow",
});

function Lightning() {
  return (
    <svg className="tm-rayo" viewBox="0 0 400 600" aria-hidden="true" preserveAspectRatio="none">
      <defs><linearGradient id="tmg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#F40030" stopOpacity="0"/><stop offset=".5" stopColor="#F40030" stopOpacity=".9"/><stop offset="1" stopColor="#F40030" stopOpacity="0"/></linearGradient></defs>
      <polyline points="260,0 170,250 250,250 120,600" fill="none" stroke="url(#tmg)" strokeWidth="10" strokeLinejoin="miter"/>
      <polyline points="330,40 260,250 320,250 230,520" fill="none" stroke="url(#tmg)" strokeWidth="3" opacity=".6"/>
    </svg>
  );
}

export function PartnerRegistration() {
  return (
    <section id="matricula-patinete" className={barlow.variable + " tm-service scroll-mt-24"}>
      <Lightning />
      <div className="tm-in">
        <h1>Registra tu<br className="tm-br" /> patinete en la DGT</h1>
        <p className="tm-claves"><span>Sin certificado digital</span><span>En menos de 24 h</span></p>
        <p className="tm-intro">Para circular, tu patinete tiene que estar inscrito en el registro de vehículos de la DGT. Nosotros nos encargamos de todo el trámite: sin colas, sin papeleo y sin certificado digital.</p>
        <div className="tm-mat">
          <div className="tm-cob">
            <span className="tm-tag tm-obl">Obligatorio</span>
            <h2>Registro en la DGT</h2>
            <ul>
              <li>Inscribimos tu patinete en el registro de vehículos de la DGT en menos de 24 h</li>
              <li>No necesitas certificado digital: nos encargamos de todo</li>
              <li>Recibes el certificado de la DGT en tu WhatsApp o email</li>
            </ul>
          </div>
          <div className="tm-cob">
            <div className="tm-precio"><span className="tm-desde">todo incluido</span>{DGT_REGISTRATION_PRICE}<small>tasa DGT incluida</small></div>
            <a className="tm-btn2" href={DGT_REGISTRATION_URL} target="_blank" rel="noopener noreferrer">Registrar mi patinete</a>
            <p className="tm-peq">Se abre la página de inscripción en una pestaña nueva.</p>
          </div>
        </div>
        <p className="tm-cruce">¿Has perdido la placa de fábrica de tu patinete certificado? <a href="/placas">Pide una placa de recambio</a></p>
        <p className="tm-cruce">Recuerda que para circular también necesitas el seguro de responsabilidad civil. <a href="/seguro#seguro-patinete">Calcula el precio de tu seguro</a></p>
      </div>
    </section>
  );
}

export function ScooterInsurance() {
  return (
    <section id="seguro-patinete" className={barlow.variable + " tm-service scroll-mt-24"}>
      <Lightning />
      <div className="tm-in">
        <p className="tm-pre">Ahora también en MonoPatín</p>
        <h1>Asegura tu<br /> patinete</h1>
        <p className="tm-intro">El seguro de responsabilidad civil es obligatorio para circular en patinete. Te lo preparamos en el momento, y si quieres, protegemos también el patinete contra robo y daños.</p>
        <div className="tm-grid">
          <div className="tm-cob">
            <span className="tm-tag tm-obl">Obligatorio</span>
            <h2>Responsabilidad civil</h2>
            <ul>
              <li>Responsabilidad civil obligatoria y voluntaria hasta 300.000 €</li>
              <li>Defensa jurídica y reclamación de daños</li>
              <li>Para conductores desde 15 años</li>
            </ul>
            <div className="tm-precio"><span className="tm-desde">desde</span>69,14 €<small>al año · VPL (hasta 25 kg)</small></div>
            <div className="tm-precio" style={{ marginTop: 4 }}>85,28 €<small>al año · VPM (más de 25 kg)</small></div>
            <p className="tm-sub" style={{ marginTop: 8, fontWeight: 700 }}>Precio con el cupón MonoPatín. Conductores desde 15 años, también menores, sin sobrecoste.</p>
          </div>
          <div className="tm-cob">
            <span className="tm-tag tm-opc">Opcional</span>
            <h2>Robo y daños</h2>
            <p className="tm-sub">(todo riesgo, póliza aparte de la RC)</p>
            <ul>
              <li>Cubre el robo y los daños de tu patinete</li>
              <li>Para patinetes de 501 € a 3.000 €, con candado homologado</li>
              <li>Puedes añadir gastos médicos del conductor</li>
            </ul>
            <table className="tm-tabla">
              <thead><tr><th>Valor del patinete</th><th>Precio al año</th></tr></thead>
              <tbody>
                <tr><td>501 € a 650 €</td><td>59,55 €</td></tr>
                <tr><td>651 € a 800 €</td><td>68,22 €</td></tr>
                <tr><td>801 € a 950 €</td><td>76,90 €</td></tr>
                <tr><td>951 € a 1.100 €</td><td>81,24 €*</td></tr>
                <tr><td>1.101 € a 1.300 €</td><td>104,29 €*</td></tr>
                <tr><td>1.301 € a 1.500 €</td><td>125,74 €*</td></tr>
                <tr><td>1.501 € a 1.800 €</td><td>158,88 €*</td></tr>
                <tr><td>1.801 € a 2.100 €</td><td>192,02 €*</td></tr>
                <tr><td>2.101 € a 2.500 €</td><td>234,91 €*</td></tr>
                <tr><td>2.501 € a 3.000 €</td><td>290,36 €*</td></tr>
              </tbody>
            </table>
            <p className="tm-nota2">Póliza aparte de la RC. Franquicia: 65 € hasta 950 € y 100 € a partir de 951 €. De más de 3.000 €, a consultar. *Desde 951 €, precio orientativo, a confirmar con el modelo exacto. Con candado homologado de nivel 3. Cupón MonoPatín: para patinetes de 501 € a 3.000 €, de hasta 1 año desde la compra, con factura y fotos.</p>
          </div>
        </div>
        <div className="tm-acc">
          <InsuranceQuote />
          <p className="tm-nota">Te enviamos el presupuesto por WhatsApp y, si quieres, también por email o te llamamos. Sin compromiso.</p>
        </div>
        <p className="tm-cruce">¿Tu patinete todavía no está matriculado? <a href="/matriculaciones#matricula-patinete">Te lo registramos en la DGT en menos de 24 h por {DGT_REGISTRATION_PRICE}</a></p>
        <p className="tm-legal">Seguro de Occident mediado por Sergio Lores Gálvez, agente exclusivo de Occident, inscrito en el Registro de Distribuidores de Seguros de la DGSFP con la clave C046845486855P. Precios orientativos; el precio final depende de los datos del conductor y del patinete.</p>
      </div>
    </section>
  );
}
