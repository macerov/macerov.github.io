# MACE ROV --- Website Redesign Brief

## Content, visual direction, animation system, and implementation instructions

**Project:** MACE ROV --- Autonomous Underwater Vehicle\
**Competition context:** Singapore AUV Challenge (SAUVC)\
**Primary goal:** Upgrade the website's typography, storytelling,
technical content, and visual polish while preserving the existing 3D
model, interactions, and successful animations.

------------------------------------------------------------------------

# 1. Instructions to the AI website-building agent

You are an expert creative developer, UX designer, motion designer, and
robotics technical communicator.

Your task is to improve the existing MACE ROV website into a premium,
technically credible underwater-robotics project showcase.

## Non-negotiable requirements

1.  **Inspect the existing project before editing.** Identify the
    framework, routes, components, styling system, 3D rendering library,
    animation library, assets, and current interactions.
2.  **Preserve working functionality.** Do not remove or regress the
    existing interactive 3D model, exploded-view controls, scroll
    interactions, navigation, or other working features.
3.  **Prioritize typography and content.** The main requested
    improvements are clearer storytelling, stronger hierarchy, readable
    technical text, and more meaningful explanations of the vehicle.
4.  **Do not rebuild everything unnecessarily.** Refactor only where it
    improves maintainability, responsiveness, performance, or visual
    quality.
5.  **Use the real vehicle as the subject.** The website must explain
    what the AUV is, what it is being developed to do, how it works, and
    how the team is engineering it.
6.  **Do not invent technical facts.** Never fabricate dimensions, mass,
    depth rating, battery capacity, sensor models, autonomy
    capabilities, test results, competition scores, or completed
    milestones. Use verified project data only. If a value is unknown,
    label it "To be confirmed" or omit it.
7.  **Separate current capability from planned capability.** Clearly
    label features as:
    -   Implemented and tested
    -   Integrated but not yet validated
    -   In development
    -   Planned
8.  **Use the official, current SAUVC rulebook as the authority for
    competition requirements.** Verify all task descriptions, scoring,
    dimensions, voltage limits, time limits, and safety requirements
    against the actual rulebook PDF before publishing them. Do not rely
    on memory or unofficial summaries.
9.  **Make the website responsive.** Desktop is the primary showcase,
    but mobile and tablet layouts must remain readable and usable.
10. **Keep the website fast.** Optimize 3D assets, images, fonts, and
    animations. Respect reduced-motion preferences and avoid
    scroll-jacking.

Before making changes, provide a short audit of the current
implementation and identify which existing components and interactions
will be retained.

------------------------------------------------------------------------

# 2. Project identity and positioning

## What the website should communicate

MACE ROV is an underwater robotics platform being developed by the MACE
Robotics team for autonomous underwater missions and the SAUVC
competition.

The vehicle combines: - A mechanical frame and component-mounting
structure - An eight-thruster propulsion arrangement - A sealed pressure
enclosure for onboard electronics - A Pixhawk-based control setup
running ArduSub - Onboard computing, sensing, and autonomy software
under development

The website should present the vehicle as a real engineering
system---not merely a CAD model or a futuristic concept.

## Brand voice

Use language that is: - Technical but understandable - Confident without
exaggeration - Concise and precise - Engineering-led rather than
marketing-heavy - Honest about development status

Avoid vague phrases such as "revolutionary technology", "unlimited
exploration", "next-generation intelligence", or "fully autonomous"
unless they are demonstrably true.

## Suggested hero copy

**Eyebrow:** MACE ROBOTICS · AUTONOMOUS UNDERWATER SYSTEMS

# BEYOND THE SURFACE.

**Subheading:** Engineering an autonomous vehicle for the underwater
world.

**Body:**

MACE ROV is an autonomous underwater vehicle being developed by the MACE
Robotics team for mission-based underwater operation. Its integrated
mechanical, propulsion, electronics, and computing systems are designed
to support controlled movement, environmental perception, and autonomous
task execution.

**Metadata chips:** - AUTONOMOUS UNDERWATER VEHICLE - 8-THRUSTER
CONFIGURATION - SAUVC COMPETITION PLATFORM

Only display the competition year after confirming the team's actual
participation year.

------------------------------------------------------------------------

# 3. Recommended website narrative and sections

Retain the existing broad page structure where possible, but improve the
purpose and content of each section.

## Section 01 --- Hero: Meet the vehicle

**Purpose:** Immediately tell visitors what the vehicle is and why it
exists.

**Headline:** BEYOND THE SURFACE.

**Content:** Use the hero copy above.

**Visual direction:** - Make the actual MACE ROV 3D model or a
high-quality render the main visual. - Use a dark, deep-ocean background
with restrained blue/cyan lighting. - Keep the vehicle clearly visible;
do not obscure it with excessive glow, particles, or text. - Use a
subtle animated depth grid, sonar sweep, or underwater light falloff. -
Add a clear scroll cue. - Provide a small "Explore the vehicle" link
that moves to the 3D section.

**Motion:** - Gentle vehicle reveal on initial load. - Slow, subtle
background movement. - Stagger the eyebrow, headline, body, and
metadata. - Avoid a long intro that delays access to the content.

## Section 02 --- Mission: What is the AUV designed to do?

**Headline:** BUILT FOR THE MISSION. DESIGNED FOR AUTONOMY.

**Suggested copy:**

The vehicle is being developed to operate underwater while carrying out
mission-specific tasks without continuous human control. Its development
brings together vehicle control, navigation, perception, and interaction
with underwater targets.

Explain the competition mission using the exact wording and requirements
from the current official SAUVC rulebook.

Create mission cards only for tasks confirmed in the current rulebook.
For each task include: - Task name - What the vehicle must do - Relevant
sensing or perception requirement - Relevant movement or control
requirement - Current project readiness (implemented, in development, or
planned)

**Important:** Do not claim that the vehicle can already complete a
mission simply because the competition requires it.

## Section 03 --- Vehicle at a glance

**Headline:** THE PLATFORM, AT A GLANCE.

Use a clean technical specification layout, not oversized decorative
numbers.

Known project context to verify before display: - Vehicle type:
Autonomous Underwater Vehicle - Propulsion: Eight-thruster
configuration - Flight controller: Pixhawk 2.4.8 - Control firmware:
ArduSub 4.7.2 - Ground-control software: QGroundControl - Pressure
enclosure: Acrylic pressure hull

Add dimensions, mass, battery configuration, sensors, onboard computer,
and depth rating only after confirming the latest design/build data.

Every specification should have: - A clear label - A value and unit -
Optional short explanation - A source or verification note in the
project's internal content data

## Section 04 --- Propulsion and movement

**Headline:** CONTROL IN EVERY DIRECTION.

**Suggested copy:**

The eight-thruster arrangement is designed to provide multi-axis
manoeuvrability. By coordinating individual thruster outputs, the
control system can generate the forces and moments required for vehicle
movement and orientation control.

Explain only the degrees of freedom supported by the actual thruster
layout and ArduSub configuration.

Recommended content: - Forward and reverse - Lateral translation -
Vertical movement - Yaw rotation - Pitch and roll, only if the
configuration supports them

**Visual direction:** - Retain the existing 3D model. - Add selectable
thruster labels. - When a thruster is selected, highlight it on the
model and show its role. - Add a simple top/side view or force-direction
illustration if it can be made technically accurate. - Do not show
invented thrust vectors or motor directions.

## Section 05 --- Mechanical architecture

**Headline:** ENGINEERED AROUND THE ENVIRONMENT.

**Suggested copy:**

The mechanical system provides the structure that brings the vehicle's
propulsion, pressure enclosure, and onboard components together. Its
geometry and component layout are developed around stability,
accessibility, protection, and practical assembly.

Explain: - Main frame and structural members - Thruster mounting and
protection - Component mounting and service access - Manufacturing
approach - Material selection - Design iterations and trade-offs

Use the existing exploded-view interaction. Each component should have a
concise explanation of its function and design reasoning.

## Section 06 --- Pressure hull and electronics enclosure

**Headline:** PROTECTING THE SYSTEM WITHIN.

**Suggested copy:**

The pressure enclosure houses sensitive electronics and is designed to
isolate them from the surrounding water. Its design involves material
selection, sealing geometry, cable penetrations, assembly tolerances,
and pressure-related considerations.

Explain the actual design: - Acrylic tube dimensions and material type,
once verified - End-cap design and retention - O-ring arrangement and
groove design - Cable penetrators and feedthroughs - Internal mounting
and serviceability - Pressure-test status

Do not state a safe operating depth or pressure rating without validated
engineering calculations and physical testing. Distinguish design target
from verified operating limit.

## Section 07 --- Electronics and control architecture

**Headline:** THE SYSTEMS THAT BRING IT TO LIFE.

**Suggested copy:**

The vehicle's electronics connect propulsion, sensing, power
distribution, and onboard control. Pixhawk and ArduSub provide the
current vehicle-control foundation, while the wider computing
architecture is being developed to support autonomous mission execution.

Show a clear system architecture diagram with verified connections only.

Potential blocks: - Battery and power distribution - ESCs - Eight
thrusters - Pixhawk 2.4.8 - ArduSub - Sensors - Onboard computer (show
exact model only when confirmed) - Communication and ground-control
interface

Use arrows to represent actual signal and power paths. Label power,
PWM/DShot/serial/Ethernet/USB or other interfaces only where confirmed.

## Section 08 --- Autonomy pipeline

**Headline:** FROM OBSERVATION TO ACTION.

Use a four-stage explanation:

1.  **SENSE** --- Collect information from the vehicle's sensors.
2.  **PERCEIVE** --- Interpret relevant features in the underwater
    environment.
3.  **PLAN** --- Determine the next navigation or mission action.
4.  **CONTROL** --- Convert the desired action into vehicle commands.

**Suggested copy:**

Autonomous operation depends on more than movement. The vehicle must
interpret sensor data, estimate its state, make decisions, and execute
control actions. The autonomy stack is being developed to connect these
stages into a reliable mission workflow.

Label each element by implementation status. Do not imply that a
complete autonomous pipeline is already operational unless demonstrated.

## Section 09 --- Interactive 3D vehicle explorer

**Headline:** EXPLORE THE ENGINEERING.

Preserve and improve the existing 3D experience.

Recommended controls: - Orbit / rotate - Zoom - Exploded view -
Component selection - X-ray or transparent view - Wireframe view - Reset
camera

Add a component information panel with: - Component name - Function -
Material or model, if confirmed - Design rationale - Development status

Ensure the 3D viewer remains usable on touchscreens and does not trap
page scrolling.

## Section 10 --- Design evolution

**Headline:** DESIGNED. BUILT. REFINED.

Present the actual development journey in chronological order.

For every iteration include: - Date or development phase - CAD image or
prototype photograph - What changed - Why it changed - What was
learned - What remains to be validated

Avoid presenting speculative future work as a completed milestone.

## Section 11 --- Competition and requirements

**Headline:** ENGINEERING TO MEET THE CHALLENGE.

Explain how the vehicle's design relates to the current SAUVC
competition requirements.

Create a compliance matrix with: - Rulebook requirement - Relevant
vehicle subsystem - Design response - Evidence or test status

Verify all rulebook values directly from the official PDF. Include the
rulebook version/date in the website's source notes or footer.

Do not publish unverified claims about dimensions, weight, voltage,
mission scoring, time limits, or safety rules.

## Section 12 --- Closing section

**Headline:** THE NEXT FRONTIER IS UNDERWATER.

**Suggested copy:**

From mechanical design and propulsion integration to sensing and
autonomy, MACE ROV represents an ongoing effort to engineer a capable
underwater robotic platform. Each design iteration moves the system
closer to reliable, mission-ready operation.

**Footer:** MACE ROBOTICS · AUTONOMOUS UNDERWATER VEHICLE DEVELOPMENT

------------------------------------------------------------------------

# 4. Visual theme and art direction

## Recommended theme: Deep Ocean Engineering

Use the current dark underwater aesthetic as the foundation, but make it
more refined and editorial.

### Colour palette

Use a restrained palette: - Deep navy / near-black: primary background -
Dark blue-grey: alternate section backgrounds - Off-white: primary
text - Cool grey: body text and secondary labels - Cyan or ice blue:
interaction accent - Muted teal: occasional technical highlight - Warm
amber: warnings or important status only

Avoid using bright cyan for every element. Accent colour should guide
attention, not decorate everything.

### Typography

Recommended font pairing: - **Headings:** Space Grotesk, weight
600--700 - **Body:** Inter, weight 400--500 - **Technical labels and
data:** IBM Plex Mono

Typography rules: - Use a clear hierarchy between eyebrow labels,
headings, subheadings, body copy, and technical metadata. - Keep
paragraph line length comfortable. - Use generous line height for body
text. - Avoid making every heading uppercase. - Use uppercase mainly for
short section labels and technical tags. - Avoid extremely thin font
weights over dark backgrounds. - Use consistent spacing and heading
sizes across sections. - Make mobile typography responsive with fluid
sizing.

Example scale (adjust to the existing design): - Hero headline:
`clamp(3rem, 8vw, 7.5rem)` - Section heading:
`clamp(2rem, 4vw, 4.5rem)` - Subheading: `clamp(1.2rem, 2vw, 1.75rem)` -
Body: `1rem–1.125rem` - Technical labels: `0.72rem–0.85rem`

### Layout

-   Use a strong editorial grid with generous negative space.
-   Alternate full-width visual sections with readable text-and-image
    layouts.
-   Keep technical cards consistent.
-   Avoid excessive glassmorphism, glowing borders, and tiny text.
-   Use thin dividers and subtle surface contrast.
-   Keep the actual vehicle as the visual hero.
-   Use authentic CAD renders, prototype photos, wiring photos, and test
    images wherever possible.

------------------------------------------------------------------------

# 5. Animation and interaction direction

The goal is to improve the visual quality of the motion---not to replace
interactions that already work.

## Motion principles

-   Motion should explain the vehicle or guide attention.
-   Keep transitions smooth and purposeful.
-   Use restrained easing and avoid excessive bounce.
-   Do not animate every element.
-   Avoid scroll-jacking and forced scroll sequences.
-   Keep text readable while animations run.
-   Provide a reduced-motion fallback.

## Recommended animations

### Hero

-   Short staggered text entrance
-   Subtle vehicle reveal
-   Gentle underwater light or particle movement
-   Slow ambient background drift

### Section transitions

-   Fade and slight vertical movement
-   Small image reveal or masked wipe
-   Staggered card entrances
-   No large parallax that makes reading difficult

### 3D vehicle

-   Smooth camera transitions
-   Highlight selected components
-   Exploded-view transitions with clear labels
-   Optional subtle idle movement only if it does not distract

### Mission cards

-   Small hover elevation
-   Icon or diagram response
-   Clear active state
-   On mobile, use tap interaction instead of hover-only content

### Development timeline

-   Progressive reveal as the user scrolls
-   Highlight the active development phase
-   Keep the timeline navigable without animation

### Technical diagrams

-   Animate signal flow only when it helps explain the architecture.
-   Use different visual styles for power, control, and sensor data
    paths.
-   Include a static readable fallback.

## Performance and accessibility

-   Respect `prefers-reduced-motion`.
-   Avoid continuous high-cost animations.
-   Lazy-load below-the-fold media.
-   Compress textures and images.
-   Use optimized GLB assets and appropriate levels of detail.
-   Avoid loading multiple large 3D scenes simultaneously.
-   Ensure text contrast meets WCAG AA where practical.
-   Provide keyboard-accessible controls and visible focus states.
-   Do not rely on colour alone to communicate component status.

------------------------------------------------------------------------

# 6. Content and technical accuracy rules

These rules are essential.

## Use three capability labels

-   **OPERATIONAL** --- implemented and successfully tested.
-   **INTEGRATED / VALIDATION PENDING** --- installed or connected, but
    not yet fully validated.
-   **IN DEVELOPMENT** --- actively being developed.
-   **PLANNED** --- intended future feature.

Use these labels consistently across mission cards, autonomy diagrams,
and specifications.

## Never invent

Do not fabricate: - Vehicle dimensions or weight - Maximum operating
depth - Pressure rating or safety factor - Battery voltage, capacity, or
runtime - Thruster thrust values - Sensor models - Computer
specifications - Communication range - Autonomous capabilities -
Competition results - Successful test claims

If information is missing, use a clearly marked placeholder in the
internal content file and omit it from the public-facing page until
confirmed.

## Competition rulebook

Use the latest official SAUVC rulebook supplied by the team or published
on the official competition website.

Before adding competition content: 1. Confirm the competition year and
rulebook version. 2. Verify each mission's name and exact objective. 3.
Verify the scoring system. 4. Verify vehicle envelope, mass, voltage,
time, and safety rules. 5. Verify any restrictions on tethering,
communication, actuation, or materials. 6. Record the page or section
supporting each published requirement.

Do not treat an old rulebook or an earlier AI-generated summary as
authoritative.

------------------------------------------------------------------------

# 7. Suggested implementation workflow

Follow this sequence to reduce the risk of breaking the current website.

## Phase 1 --- Audit

-   Inspect all routes and page sections.
-   Identify the current framework and dependencies.
-   Locate the 3D model, textures, and interaction logic.
-   Identify existing animations and scroll triggers.
-   Record current desktop, tablet, and mobile behaviour.
-   Take screenshots before changing the design.

**Deliverable:** A short audit and a list of files/components to modify.

## Phase 2 --- Content architecture

-   Create a central content data file for headings, descriptions,
    specifications, mission content, and status labels.
-   Separate verified facts from placeholders.
-   Rewrite section copy using this brief.
-   Remove repetitive or generic text.
-   Ensure every section has one clear purpose.

**Deliverable:** A complete content pass before major visual changes.

## Phase 3 --- Typography and design system

-   Introduce the selected font families.
-   Establish global font sizes, line heights, weights, and spacing.
-   Improve heading hierarchy.
-   Improve paragraph widths and readability.
-   Standardize cards, labels, dividers, and technical metadata.

**Deliverable:** Consistent typography across the entire site.

## Phase 4 --- Visual refinement

-   Refine the deep-ocean palette.
-   Improve section composition and whitespace.
-   Use authentic vehicle imagery.
-   Make specifications and diagrams easier to scan.
-   Keep the existing visual identity recognizable.

**Deliverable:** A polished responsive layout.

## Phase 5 --- Motion refinement

-   Retain successful animations.
-   Refine timing and easing.
-   Add subtle section reveals where useful.
-   Improve component-selection feedback in the 3D viewer.
-   Add reduced-motion support.

**Deliverable:** A smooth, purposeful motion system.

## Phase 6 --- Validation

Test: - Desktop at common laptop and large-screen widths - Tablet
portrait and landscape - Mobile widths - Keyboard navigation -
Reduced-motion mode - 3D viewer performance - Page load performance -
All existing buttons and controls - All links and navigation - Text
overflow and contrast

Check browser console errors and verify that the original 3D and scroll
interactions still work.

**Deliverable:** A stable, publish-ready website.

------------------------------------------------------------------------

# 8. Final instruction to the coding agent

Do not start by replacing the entire website with a new template.

First understand the existing implementation. Then preserve its
strongest features and improve the content, typography, layout, and
motion around them.

The finished website should feel like a premium underwater robotics
engineering portfolio: visually immersive, technically informative, easy
to navigate, and honest about the vehicle's current development stage.

A visitor should leave understanding: 1. What MACE ROV is. 2. What the
vehicle is being developed to accomplish. 3. How its propulsion,
mechanical, electrical, and computing systems work together. 4. What
makes the design technically interesting. 5. What has been completed and
what is still being developed.

**The 3D model attracts attention. The engineering story earns
credibility.**
