import type { Metadata } from 'next';
import { FAQGroup } from '@/components/ui/FAQGroup';
import { PublicAdSlot } from '@/components/monetization/PublicAdSlot';
import styles from './faqs.module.css';

const CONTACT = 'mailto:sales@relnets.com?subject=Consulta%20sobre%20servicios%20RelNets';

export const metadata: Metadata = {
  title: 'Preguntas frecuentes | RelNets',
  description: 'Respuestas sobre diseño web, sistemas de citas, automatizaciones, sistemas administrativos y asistentes de IA de RelNets.'
};

export default function FAQsPage() {
  return <main className={styles.page}>
    <header className={styles.header}>
      <div>
        <span className={styles.kicker}>Centro de información</span>
        <h1>Preguntas frecuentes</h1>
        <p>Lo esencial para conocer nuestros servicios, entender el proceso y comenzar tu proyecto digital.</p>
      </div>
      <div className={styles.headerActions}><a className={styles.primaryAction} href={CONTACT}>Consultar mi proyecto</a></div>
    </header>
    <div className={styles.notice}><span>¿No encuentras tu respuesta?</span><p>Cuéntanos qué necesitas resolver y te orientaremos sobre el tipo de solución que puede funcionar para tu negocio.</p></div>
    <PublicAdSlot surface="public_docs" format="contextual_ad" placement="faqs_after_intro" />
    <div className={styles.groups}>
      <FAQGroup title="Servicios" description="Qué podemos diseñar y desarrollar." items={[
        {question:'¿Qué tipo de proyectos realiza RelNets?',answer:<p>Diseñamos sitios web profesionales, sistemas de citas y reservaciones, automatizaciones, sistemas administrativos, chatbots y asistentes de IA, además de diseño digital.</p>},
        {question:'¿Pueden crear una solución desde cero?',answer:<p>Sí. Podemos partir de una necesidad, proceso o idea y definir una solución a medida. Primero revisamos el alcance y las prioridades para proponer una ruta viable.</p>},
        {question:'¿También pueden mejorar una página o sistema que ya existe?',answer:<p>Podemos revisar un proyecto existente y valorar mejoras de diseño, experiencia, rendimiento, integraciones o funcionalidades. La viabilidad depende del acceso y de la tecnología actual.</p>}
      ]}/>
      <FAQGroup title="Cotización y tiempos" description="Cómo definimos alcance, inversión y calendario." items={[
        {question:'¿Cuánto cuesta un sitio web o sistema?',answer:<p>El costo depende de las páginas, funcionalidades, integraciones, contenido y nivel de personalización. Después de conocer el proyecto, entregamos una propuesta con alcance y costos definidos.</p>},
        {question:'¿Cuánto tarda un proyecto?',answer:<p>El calendario depende de la complejidad, los materiales disponibles y las validaciones necesarias. La propuesta establece entregables y tiempos estimados antes de iniciar.</p>},
        {question:'¿La cotización tiene algún compromiso?',answer:<p>No. La conversación inicial sirve para entender la necesidad. Antes de comenzar, revisas y aceptas la propuesta y sus condiciones.</p>}
      ]}/>
      <FAQGroup title="Desarrollo y acompañamiento" description="Qué ocurre durante y después de la entrega." items={[
        {question:'¿Puedo revisar el avance antes de publicar?',answer:<p>Sí. El proceso contempla revisiones y validaciones de los entregables acordados antes del lanzamiento.</p>},
        {question:'¿Ofrecen mantenimiento y soporte?',answer:<p>Podemos incluir opciones de mantenimiento, soporte y evolución según las necesidades del proyecto. Se describen por separado en la propuesta.</p>},
        {question:'¿Quién administra el dominio y los contenidos?',answer:<p>Definimos desde el inicio los accesos, responsabilidades y forma de administración. La propuesta especifica qué cuentas y servicios necesita el proyecto.</p>}
      ]}/>
      <FAQGroup title="Automatización e inteligencia artificial" description="Integraciones, chatbots y asistentes." items={[
        {question:'¿Qué procesos se pueden automatizar?',answer:<p>Podemos evaluar tareas repetitivas como recepción de solicitudes, avisos, captura de datos, seguimiento y generación de reportes. La automatización se diseña según tus herramientas y reglas de negocio.</p>},
        {question:'¿Un chatbot puede atender a mis clientes?',answer:<p>Puede responder preguntas frecuentes y orientar a las personas con información que tú autorices. También podemos definir cuándo debe transferir la conversación a una persona.</p>},
        {question:'¿Un asistente de IA puede ejecutar cualquier acción?',answer:<p>No debe tener permisos ilimitados. Definimos herramientas, fuentes de información, límites y aprobaciones para que las acciones sensibles requieran supervisión.</p>}
      ]}/>
      <FAQGroup title="Comenzar" description="Cómo dar el primer paso." items={[
        {question:'¿Qué información debo compartir para solicitar una propuesta?',answer:<p>Basta con explicar brevemente a qué se dedica tu negocio, qué problema quieres resolver y qué resultado esperas. No envíes contraseñas ni datos sensibles por correo.</p>},
        {question:'¿Cómo puedo contactar a RelNets?',answer:<p>Puedes <a href={CONTACT}>escribirnos por correo</a> con una descripción de tu idea. Te responderemos para conocer los detalles y valorar los siguientes pasos.</p>}
      ]}/>
    </div>
  </main>;
}
