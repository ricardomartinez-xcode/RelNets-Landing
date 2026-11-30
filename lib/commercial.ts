export const services = [
 {slug:'web',title:'Sitios web profesionales',icon:'01',description:'Presencia digital que facilita que tus clientes te encuentren y contacten.',features:['Diseño adaptable a móviles','SEO técnico y rendimiento','Formularios y analítica'],audience:'Negocios que quieren lanzar o renovar su presencia en internet.'},
 {slug:'citas',title:'Citas y reservaciones',icon:'02',description:'Organiza disponibilidad y reservaciones sin depender de mensajes manuales.',features:['Agenda en línea','Confirmaciones y recordatorios','Panel de administración'],audience:'Consultorios, profesionales y negocios que trabajan con citas.'},
 {slug:'automatizacion',title:'Automatización de procesos',icon:'03',description:'Conecta herramientas para reducir tareas repetitivas y errores.',features:['Flujos de trabajo','Integración de sistemas','Reportes y notificaciones'],audience:'Equipos con procesos repetitivos o información dispersa.'},
 {slug:'sistemas',title:'Sistemas administrativos',icon:'04',description:'Centraliza la información y las operaciones de tu negocio.',features:['Paneles administrativos','Roles y permisos','Registros y bases de datos'],audience:'Organizaciones que necesitan herramientas adaptadas a su operación.'},
 {slug:'ia',title:'Chatbots y asistentes IA',icon:'05',description:'Incorpora asistencia inteligente con fuentes, permisos y límites definidos.',features:['Bases de conocimiento','Automatización asistida','Escalamiento humano'],audience:'Equipos que desean mejorar la atención y el acceso a información.'},
 {slug:'diseno',title:'Diseño digital',icon:'06',description:'Construye una identidad coherente y experiencias digitales fáciles de utilizar.',features:['Identidad visual','Diseño de interfaces','Prototipos y experiencia de usuario'],audience:'Marcas que necesitan comunicar mejor su propuesta.'}
] as const;
export const statusLabels = {recibida:'Recibida',revision:'En revisión',propuesta:'Propuesta preparada',aceptada:'Aceptada',cerrada:'Cerrada'} as const;
export const API = 'https://relnets-commercial-api.ricardomartinez-e8c.workers.dev';
export async function commercialRequest<T>(path:string,data:unknown,token?:string):Promise<T>{
 const response=await fetch(API+path,{method:'POST',headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body:JSON.stringify(data),cache:'no-store'});
 const result=await response.json();
 if(!response.ok) throw new Error(result.error||'No se pudo completar la solicitud.');
 return result as T;
}
