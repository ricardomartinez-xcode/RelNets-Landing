import {Admin} from '@/components/commercial/Admin';
import s from '@/components/commercial/commercial.module.css';
export const metadata={title:'Gestión comercial | RelNets',robots:{index:false,follow:false}};
export default function Page(){return <main className={s.page}><span className={s.kicker}>Acceso restringido</span><h1>Gestión comercial.</h1><p className={s.lead}>Consulta y actualiza solicitudes. La autenticación se valida en el servidor.</p><div className={s.panel}><Admin/></div></main>}
