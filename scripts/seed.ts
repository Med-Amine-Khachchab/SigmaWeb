import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Demo users. Passwords must be supplied through the environment and are never stored in source control.
  const adminEmail = process.env.DEMO_ADMIN_EMAIL ?? 'demo-admin@example.com';
  const userEmail = process.env.DEMO_USER_EMAIL ?? 'demo-user@example.com';
  const adminPasswordValue = process.env.DEMO_ADMIN_PASSWORD;
  const userPasswordValue = process.env.DEMO_USER_PASSWORD;
  if (!adminPasswordValue || !userPasswordValue) {
    throw new Error('Set DEMO_ADMIN_PASSWORD and DEMO_USER_PASSWORD before running the demo seed.');
  }
  const adminPassword = await bcrypt.hash(adminPasswordValue, 12);
  const userPassword = await bcrypt.hash(userPasswordValue, 12);

  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: { email: adminEmail, name: 'Demo Admin', password: adminPassword, role: 'ADMIN' },
  });

  const user = await prisma.user.upsert({
    where: { email: userEmail },
    update: {},
    create: { email: userEmail, name: 'Demo User', password: userPassword, role: 'USER' },
  });

  console.log('Users seeded');

  // Categories
  const cats = [
    { name: 'Microcontrollers', slug: 'microcontrollers' },
    { name: 'IoT', slug: 'iot' },
    { name: 'Electronics', slug: 'electronics' },
    { name: 'Programming', slug: 'programming' },
    { name: 'Projects', slug: 'projects' },
    { name: 'PCB Design', slug: 'pcb-design' },
  ];

  const categoryMap: Record<string, any> = {};
  for (const c of cats) {
    const cat = await prisma.category.upsert({
      where: { slug: c.slug },
      update: {},
      create: c,
    });
    categoryMap[c.slug] = cat;
  }
  console.log('Categories seeded');

  // Tags
  const tagNames = ['Arduino', 'STM32', 'ESP32', 'Sensors', 'IoT', 'C', 'Embedded', 'WiFi', 'Bluetooth', 'RTOS', 'PCB', 'LED', 'Motor', 'Beginner', 'Advanced'];
  const tagMap: Record<string, any> = {};
  for (const t of tagNames) {
    const slug = t.toLowerCase().replace(/\s+/g, '-');
    const tag = await prisma.tag.upsert({
      where: { slug },
      update: {},
      create: { name: t, slug },
    });
    tagMap[slug] = tag;
  }
  console.log('Tags seeded');

  // Blog Posts
  const posts = [
    {
      title: 'Getting Started with Arduino: A Complete Beginner Guide',
      slug: 'getting-started-with-arduino',
      excerpt: 'Learn the fundamentals of Arduino programming and build your first project with this comprehensive beginner guide.',
      content: `## Introduction to Arduino\n\nArduino is one of the most popular platforms for learning embedded systems. In this guide, we'll cover everything you need to know to get started.\n\n## What You'll Need\n\n- Arduino Uno board\n- USB cable\n- Breadboard and jumper wires\n- LEDs and resistors\n\n## Setting Up the Arduino IDE\n\nDownload the Arduino IDE from the official website. Install it and connect your Arduino board via USB.\n\n## Your First Sketch: Blink\n\n\`\`\`c\nvoid setup() {\n  pinMode(LED_BUILTIN, OUTPUT);\n}\n\nvoid loop() {\n  digitalWrite(LED_BUILTIN, HIGH);\n  delay(1000);\n  digitalWrite(LED_BUILTIN, LOW);\n  delay(1000);\n}\n\`\`\`\n\n## Understanding Digital I/O\n\nDigital pins can be configured as INPUT or OUTPUT. Use \`pinMode()\` to set the direction and \`digitalWrite()\` / \`digitalRead()\` to interact with them.\n\n## Next Steps\n\nOnce you're comfortable with basic I/O, try adding sensors and exploring analog readings with \`analogRead()\`.`,
      featuredImage: 'https://cdn.abacus.ai/images/813561b3-0656-4774-b280-989a44d46b7c.png',
      categorySlug: 'microcontrollers',
      tagSlugs: ['arduino', 'beginner', 'led'],
      status: 'PUBLISHED',
    },
    {
      title: 'STM32 Development: From Zero to Production',
      slug: 'stm32-development-zero-to-production',
      excerpt: 'Dive deep into STM32 microcontrollers, learn HAL programming, and build production-ready firmware.',
      content: `## Why STM32?\n\nSTM32 microcontrollers from STMicroelectronics offer excellent performance, rich peripherals, and professional-grade tools.\n\n## Setting Up STM32CubeIDE\n\nSTM32CubeIDE is the official IDE that integrates code generation, compilation, and debugging.\n\n## Understanding the HAL Library\n\nThe Hardware Abstraction Layer (HAL) simplifies peripheral access:\n\n\`\`\`c\nHAL_GPIO_WritePin(GPIOA, GPIO_PIN_5, GPIO_PIN_SET);\nHAL_Delay(500);\nHAL_GPIO_WritePin(GPIOA, GPIO_PIN_5, GPIO_PIN_RESET);\n\`\`\`\n\n## Key Peripherals\n\n- **UART** for serial communication\n- **SPI/I2C** for sensors and displays\n- **ADC** for analog measurements\n- **Timers** for PWM and precise timing\n\n## Debugging Tips\n\nUse the built-in ST-Link debugger for step-through debugging and watch variables in real-time.`,
      featuredImage: 'https://cdn.abacus.ai/images/6c4bb83c-e147-4b38-9022-b2dca4836079.png',
      categorySlug: 'microcontrollers',
      tagSlugs: ['stm32', 'c', 'advanced', 'embedded'],
      status: 'PUBLISHED',
    },
    {
      title: 'Building IoT Projects with ESP32 and WiFi',
      slug: 'iot-projects-esp32-wifi',
      excerpt: 'Connect your projects to the internet using ESP32 WiFi capabilities and build smart IoT solutions.',
      content: `## ESP32: The IoT Powerhouse\n\nThe ESP32 combines WiFi, Bluetooth, and powerful processing in a tiny, affordable package.\n\n## Connecting to WiFi\n\n\`\`\`c\n#include <WiFi.h>\n\nvoid setup() {\n  Serial.begin(115200);\n  WiFi.begin("your_ssid", "your_password");\n  while (WiFi.status() != WL_CONNECTED) {\n    delay(500);\n    Serial.print(".");\n  }\n  Serial.println("Connected!");\n}\n\`\`\`\n\n## Building a Web Server\n\nCreate a simple web server to control devices remotely through a browser interface.\n\n## MQTT for IoT Communication\n\nMQTT is a lightweight protocol perfect for IoT. Use it to send sensor data to cloud platforms.\n\n## Cloud Integration\n\nConnect your ESP32 to platforms like ThingsBoard, Blynk, or AWS IoT for data visualization and remote control.`,
      featuredImage: 'https://cdn.abacus.ai/images/4353337d-4b07-455b-b91e-317e9816c1d2.png',
      categorySlug: 'iot',
      tagSlugs: ['esp32', 'iot', 'wifi', 'embedded'],
      status: 'PUBLISHED',
    },
    {
      title: 'Sensor Interfacing: Temperature, Humidity & Motion',
      slug: 'sensor-interfacing-guide',
      excerpt: 'Learn how to interface common sensors with microcontrollers for environmental monitoring and automation.',
      content: `## Sensors in Embedded Systems\n\nSensors are the eyes and ears of your embedded projects, converting physical quantities into electrical signals.\n\n## DHT22: Temperature & Humidity\n\nThe DHT22 provides accurate temperature and humidity readings over a single-wire digital interface.\n\n## PIR Motion Sensor\n\nPassive Infrared sensors detect movement by measuring changes in infrared radiation.\n\n\`\`\`c\nint pirPin = 2;\nint motionDetected = digitalRead(pirPin);\nif (motionDetected == HIGH) {\n  Serial.println("Motion detected!");\n}\n\`\`\`\n\n## Ultrasonic Distance Sensor\n\nHC-SR04 uses sound waves to measure distances up to 400cm with good accuracy.\n\n## Best Practices\n\n- Always add proper decoupling capacitors\n- Use pull-up/pull-down resistors where needed\n- Implement proper error handling for sensor readings`,
      featuredImage: 'https://cdn.abacus.ai/images/e4c268ef-df14-4fbd-94fb-ba38c6615bf5.png',
      categorySlug: 'electronics',
      tagSlugs: ['sensors', 'arduino', 'beginner'],
      status: 'PUBLISHED',
    },
    {
      title: 'PCB Design Fundamentals for Beginners',
      slug: 'pcb-design-fundamentals',
      excerpt: 'Master the basics of PCB design including schematic capture, layout rules, and manufacturing considerations.',
      content: `## From Breadboard to PCB\n\nMoving from prototype to a custom PCB is a crucial step in making your projects professional and reliable.\n\n## PCB Design Software\n\nPopular tools include:\n- **KiCad** (free, open-source)\n- **Altium Designer** (professional)\n- **EasyEDA** (web-based)\n\n## Schematic Design\n\nStart with a clear schematic that captures all component connections and power distribution.\n\n## Layout Guidelines\n\n- Keep signal traces short\n- Use ground planes for noise reduction\n- Follow proper trace width calculations for current capacity\n- Place decoupling capacitors close to ICs\n\n## Design for Manufacturing (DFM)\n\nConsider manufacturing constraints like minimum trace width, drill sizes, and clearances when designing your PCB.`,
      featuredImage: 'https://cdn.abacus.ai/images/b65505ae-e334-476d-9e74-b59c5901cce7.png',
      categorySlug: 'pcb-design',
      tagSlugs: ['pcb', 'beginner', 'embedded'],
      status: 'PUBLISHED',
    },
    {
      title: 'C Programming for Microcontrollers',
      slug: 'c-programming-microcontrollers',
      excerpt: 'Essential C programming concepts specifically tailored for embedded systems and microcontroller development.',
      content: `## Why C for Embedded?\n\nC remains the dominant language in embedded systems due to its direct hardware access, efficiency, and deterministic behavior.\n\n## Memory Management\n\nIn embedded systems, memory is limited. Understand the difference between stack and heap allocation.\n\n\`\`\`c\n// Stack allocation (preferred in embedded)\nuint8_t buffer[256];\n\n// Avoid dynamic allocation when possible\n// malloc/free can cause fragmentation\n\`\`\`\n\n## Bit Manipulation\n\n\`\`\`c\n// Set bit 3\nPORTA |= (1 << 3);\n\n// Clear bit 3\nPORTA &= ~(1 << 3);\n\n// Toggle bit 3\nPORTA ^= (1 << 3);\n\`\`\`\n\n## Volatile Keyword\n\nAlways use \`volatile\` for hardware registers and variables modified in ISRs.\n\n## Interrupt Service Routines\n\nKeep ISRs short and fast. Set flags in ISRs and process them in the main loop.`,
      featuredImage: 'https://cdn.abacus.ai/images/94023a3b-8087-40da-9fd1-c07d8cc289a0.png',
      categorySlug: 'programming',
      tagSlugs: ['c', 'embedded', 'advanced'],
      status: 'PUBLISHED',
    },
    {
      title: 'Building a Robot with Arduino and Motor Control',
      slug: 'building-robot-arduino-motor-control',
      excerpt: 'Build a simple autonomous robot using Arduino, DC motors, and obstacle avoidance sensors.',
      content: `## Robot Building Basics\n\nBuilding a robot is one of the most exciting embedded systems projects. Let's create a simple obstacle-avoiding robot.\n\n## Components Needed\n\n- Arduino Uno\n- L298N Motor Driver\n- 2x DC Motors with wheels\n- Ultrasonic sensor (HC-SR04)\n- Battery pack (7.4V)\n- Robot chassis\n\n## Motor Control with L298N\n\n\`\`\`c\nvoid moveForward() {\n  analogWrite(ENA, 200);\n  analogWrite(ENB, 200);\n  digitalWrite(IN1, HIGH);\n  digitalWrite(IN2, LOW);\n  digitalWrite(IN3, HIGH);\n  digitalWrite(IN4, LOW);\n}\n\`\`\`\n\n## Obstacle Detection\n\nUse the ultrasonic sensor to detect obstacles and change direction automatically.\n\n## Putting It All Together\n\nCombine motor control with sensor feedback to create an autonomous navigation system.`,
      featuredImage: 'https://cdn.abacus.ai/images/401e3a66-8e46-4a59-8978-3ab446747186.png',
      categorySlug: 'projects',
      tagSlugs: ['arduino', 'motor', 'beginner', 'sensors'],
      status: 'PUBLISHED',
    },
    {
      title: 'Smart Home Dashboard with ESP32 and IoT',
      slug: 'smart-home-dashboard-esp32',
      excerpt: 'Create a web-based smart home dashboard to monitor and control your home devices using ESP32.',
      content: `## Smart Home with ESP32\n\nBuild a complete smart home system that you can monitor and control from any device in your network.\n\n## System Architecture\n\n- ESP32 as the central hub\n- Temperature and humidity sensors\n- Relay modules for light control\n- Web dashboard for monitoring\n\n## Building the Web Interface\n\nCreate an elegant dashboard using HTML, CSS, and JavaScript served directly from the ESP32.\n\n## Sensor Data Collection\n\nRead multiple sensors and display real-time data on the dashboard with auto-refresh.\n\n## Remote Control\n\nControl lights, fans, and other devices through the web interface with simple toggle buttons.\n\n## Future Enhancements\n\n- Add voice control with Google Assistant\n- Integrate with Home Assistant\n- Add scheduling and automation rules`,
      featuredImage: 'https://cdn.abacus.ai/images/f67bb81a-3a14-40f0-a4db-a7f492e25a73.png',
      categorySlug: 'iot',
      tagSlugs: ['esp32', 'iot', 'wifi', 'sensors'],
      status: 'PUBLISHED',
    },
    {
      title: 'Introduction to RTOS for Embedded Systems',
      slug: 'introduction-rtos-embedded',
      excerpt: 'Understand Real-Time Operating Systems and learn when and how to use FreeRTOS in your embedded projects.',
      content: `## What is an RTOS?\n\nA Real-Time Operating System manages tasks with timing guarantees, essential for complex embedded applications.\n\n## Why Use an RTOS?\n\n- Concurrent task management\n- Priority-based scheduling\n- Better code organization\n- Easier to meet timing requirements\n\n## FreeRTOS Basics\n\n\`\`\`c\nvoid vTask1(void *pvParameters) {\n  for (;;) {\n    // Task code here\n    vTaskDelay(pdMS_TO_TICKS(100));\n  }\n}\n\nxTaskCreate(vTask1, "Task1", 1024, NULL, 1, NULL);\n\`\`\`\n\n## Synchronization Primitives\n\n- **Semaphores** for resource protection\n- **Queues** for inter-task communication\n- **Mutexes** for mutual exclusion\n\n## When to Use an RTOS\n\nUse RTOS when your project has multiple time-critical tasks that need to run concurrently.`,
      featuredImage: 'https://cdn.abacus.ai/images/6b407375-47f2-436e-8aaf-65c7944e5eed.png',
      categorySlug: 'programming',
      tagSlugs: ['rtos', 'c', 'advanced', 'embedded'],
      status: 'PUBLISHED',
    },
    {
      title: 'Bluetooth Low Energy with ESP32',
      slug: 'bluetooth-low-energy-esp32',
      excerpt: 'Learn how to implement BLE communication with ESP32 for wearables, beacons, and low-power IoT devices.',
      content: `## BLE Overview\n\nBluetooth Low Energy is designed for short-range, low-power wireless communication - perfect for IoT devices.\n\n## ESP32 BLE Server\n\nCreate a BLE server that advertises services and characteristics.\n\n## GATT Services\n\nDefine custom services and characteristics for your specific application needs.\n\n## Mobile App Integration\n\nConnect your BLE device to mobile apps using standard BLE protocols.\n\n## Power Optimization\n\n- Use deep sleep modes\n- Minimize advertising intervals\n- Optimize connection parameters\n\n## Use Cases\n\n- Wearable health monitors\n- Indoor positioning beacons\n- Smart home sensors\n- Wireless controllers`,
      featuredImage: 'https://cdn.abacus.ai/images/834cc917-9c6c-4f9e-ba63-4f50d1e14d57.png',
      categorySlug: 'iot',
      tagSlugs: ['esp32', 'bluetooth', 'iot', 'embedded'],
      status: 'PUBLISHED',
    },
  ];

  for (const p of posts) {
    const catId = categoryMap[p.categorySlug]?.id;
    const tagConnections = (p.tagSlugs ?? []).map((s: string) => ({ id: tagMap[s]?.id })).filter((t: any) => t?.id);
    const wordCount = (p.content ?? '').split(/\s+/).filter(Boolean).length;
    const readingTime = Math.max(1, Math.ceil(wordCount / 200));

    await prisma.blogPost.upsert({
      where: { slug: p.slug },
      update: {},
      create: {
        title: p.title,
        slug: p.slug,
        excerpt: p.excerpt,
        content: p.content,
        featuredImage: p.featuredImage,
        categoryId: catId,
        authorId: admin.id,
        status: p.status,
        readingTime,
        tags: { connect: tagConnections },
      },
    });
  }
  console.log('Blog posts seeded');

  // Team Members
  const teamMembers = [
    { name: 'Ahmed Benali', role: 'Founder & Lead Instructor', bio: 'Embedded systems engineer with 10+ years of experience in microcontroller programming and IoT solutions.', image: 'https://cdn.abacus.ai/images/9da555b4-1b93-4734-a64e-c8ffb26ab07e.png', socialLinks: JSON.stringify({ linkedin: '#', twitter: '#', github: '#' }), order: 1 },
    { name: 'Sara Mansouri', role: 'Embedded Systems Instructor', bio: 'Electronics expert specializing in STM32, FPGA, and real-time systems. Passionate about education.', image: 'https://cdn.abacus.ai/images/f145b6d3-7b47-4e47-b6ed-f2eb6f9d015c.png', socialLinks: JSON.stringify({ linkedin: '#', github: '#' }), order: 2 },
    { name: 'Youssef El Amrani', role: 'IoT Developer', bio: 'Full-stack IoT developer building connected solutions with ESP32, MQTT, and cloud platforms.', image: 'https://cdn.abacus.ai/images/0d8b34ed-ee79-44b4-b313-a8ddc9739d19.png', socialLinks: JSON.stringify({ linkedin: '#', github: '#', twitter: '#' }), order: 3 },
    { name: 'Nadia Chraibi', role: 'Content Creator', bio: 'Technical writer and video creator making embedded systems accessible through engaging educational content.', image: 'https://cdn.abacus.ai/images/92b35aba-693a-43d0-b2b6-4dd449fa7a05.png', socialLinks: JSON.stringify({ twitter: '#', linkedin: '#' }), order: 4 },
    { name: 'Khalid Tazi', role: 'Electronics Designer', bio: 'PCB designer and electronics engineer creating custom boards and hardware prototypes for production.', image: '', socialLinks: JSON.stringify({ linkedin: '#' }), order: 5 },
    { name: 'Fatima Zohra', role: 'Community Manager', bio: 'Building and nurturing the Sigma Embedded community, organizing workshops and events.', image: '', socialLinks: JSON.stringify({ twitter: '#', linkedin: '#' }), order: 6 },
  ];

  for (const m of teamMembers) {
    const existing = await prisma.teamMember.findFirst({ where: { name: m.name } });
    if (!existing) {
      await prisma.teamMember.create({ data: m });
    }
  }
  console.log('Team members seeded');

  // Media Gallery
  const mediaItems = [
    { title: 'Arduino Workshop 2025', imageUrl: 'https://cdn.abacus.ai/images/dbbc9375-8059-4c59-986c-7ea2f57d75b2.png', category: 'Workshops' },
    { title: 'Electronics Lab Session', imageUrl: 'https://cdn.abacus.ai/images/7ced2da3-94a3-475c-b51b-6edab248dde6.png', category: 'Events' },
    { title: 'ESP32 IoT Project Demo', imageUrl: 'https://cdn.abacus.ai/images/e954d739-551e-4584-b7c4-f11315b89a37.png', category: 'Projects' },
    { title: 'PCB Design Workshop', imageUrl: 'https://cdn.abacus.ai/images/b65505ae-e334-476d-9e74-b59c5901cce7.png', category: 'Workshops' },
    { title: 'Community Meetup', imageUrl: 'https://cdn.abacus.ai/images/79973f05-d561-41c6-81f2-d991edd5f9c9.png', category: 'Community' },
    { title: 'Robotics Project Showcase', imageUrl: 'https://cdn.abacus.ai/images/401e3a66-8e46-4a59-8978-3ab446747186.png', category: 'Projects' },
    { title: 'Sensor Integration Demo', imageUrl: 'https://cdn.abacus.ai/images/e4c268ef-df14-4fbd-94fb-ba38c6615bf5.png', category: 'Projects' },
    { title: 'STM32 Hands-on Session', imageUrl: 'https://cdn.abacus.ai/images/6c4bb83c-e147-4b38-9022-b2dca4836079.png', category: 'Events' },
  ];

  for (const m of mediaItems) {
    const existing = await prisma.mediaGallery.findFirst({ where: { title: m.title } });
    if (!existing) {
      await prisma.mediaGallery.create({ data: m });
    }
  }
  console.log('Media gallery seeded');

  console.log('Seeding complete!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
