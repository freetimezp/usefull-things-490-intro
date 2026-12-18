/* =========================================
   DIFFERENCE STUDIO
   THREE.JS / GLSL LIQUID BACKGROUND
========================================= */

import * as THREE from "three";

/* =========================================
   VERTEX SHADER
========================================= */

const vertexShader = /* glsl */ `

    varying vec2 vUv;

    void main() {

        vUv = uv;

        gl_Position = projectionMatrix *
                      modelViewMatrix *
                      vec4(position, 1.0);

    }

`;

/* =========================================
   FRAGMENT SHADER
========================================= */

const fragmentShader = /* glsl */ `

    precision highp float;

    uniform float uTime;
    uniform vec2 uResolution;
    uniform vec2 uMouse;
    uniform float uMouseActive;

    uniform vec2 uMouseVelocity;
    uniform float uDistortion;

    varying vec2 vUv;

    /* =====================================
       RANDOM / NOISE
    ===================================== */

    float random(vec2 st) {

        return fract(
            sin(dot(st, vec2(127.1, 311.7)))
            * 43758.5453123
        );

    }

    float noise(vec2 st) {

        vec2 i = floor(st);
        vec2 f = fract(st);

        vec2 u = f * f * (3.0 - 2.0 * f);

        float a = random(i);
        float b = random(i + vec2(1.0, 0.0));
        float c = random(i + vec2(0.0, 1.0));
        float d = random(i + vec2(1.0, 1.0));

        return mix(
            mix(a, b, u.x),
            mix(c, d, u.x),
            u.y
        );

    }

    /* =====================================
       FRACTAL BROWNIAN MOTION
    ===================================== */

    float fbm(vec2 st) {

        float value = 0.0;
        float amplitude = 0.5;

        for (int i = 0; i < 5; i++) {

            value += amplitude * noise(st);

            st *= 2.0;
            amplitude *= 0.5;

        }

        return value;

    }

    /* =====================================
       MAIN SHADER
    ===================================== */

    void main() {

        vec2 uv = vUv;

        float aspect = uResolution.x / uResolution.y;

        vec2 p = uv - 0.5;

        p.x *= aspect;

        float time = uTime * 0.12;

        /* =================================
           MOUSE INTERACTION
        ================================= */

        vec2 mouse = uMouse - 0.5;

        mouse.x *= aspect;

        float mouseDistance = distance(p, mouse);

        float mouseInfluence = (
            1.0 - smoothstep(0.0, 0.48, mouseDistance)
        ) * uMouseActive;

        vec2 direction = normalize(
            p - mouse + vec2(0.0001)
        );

        /* =================================
           ORGANIC DISTORTION
        ================================= */

        vec2 distorted = p;

        // Radial liquid displacement
        distorted += direction
            * mouseInfluence
            * (0.13 + uDistortion * 0.22);

        // Directional displacement
        distorted += uMouseVelocity
            * mouseInfluence
            * 0.035;

        /* =================================
           ORGANIC WARP
        ================================= */

        float warp1 = fbm(
            distorted * 2.5 +
            vec2(time, -time * 0.7)
        );

        float warp2 = fbm(
            distorted * 3.0 -
            vec2(time * 0.5, time)
        );

        vec2 flow = distorted;

        flow += vec2(
            warp1 - 0.5,
            warp2 - 0.5
        ) * 0.75;

        /* =================================
           LIQUID FIELD
        ================================= */

        float field = fbm(
            flow * 4.0 +
            vec2(time * 0.8, -time)
        );

        float secondary = fbm(
            flow * 7.0 -
            vec2(time, time * 0.6)
        );

        float liquid = field * 0.7 + secondary * 0.3;

        /* =================================
           WAVE PATTERNS
        ================================= */

        float waves = sin(
            length(flow) * 17.0
            - liquid * 12.0
            + time * 2.0
        );

        float waveMask = smoothstep(
            -0.3,
            0.9,
            waves
        );

        /* =================================
           CONTRAST
        ================================= */

        float pattern = smoothstep(
            0.32,
            0.76,
            liquid
        );

        float details = smoothstep(
            0.35,
            0.8,
            secondary
        );

        float surface = mix(
            pattern,
            waveMask,
            0.2
        );

        /* =================================
           MOUSE LIGHT
        ================================= */

        float mouseLight = exp(
            -mouseDistance * 5.0
        ) * uMouseActive;

        /* =================================
           FINAL COLORS
        ================================= */

        vec3 black = vec3(0.012, 0.012, 0.012);

        vec3 darkGray = vec3(0.11, 0.11, 0.11);

        vec3 silver = vec3(0.65, 0.65, 0.62);

        vec3 white = vec3(0.92, 0.92, 0.88);

        vec3 color = mix(
            black,
            darkGray,
            surface * 0.65
        );

        color = mix(
            color,
            silver,
            details * 0.18
        );

        color += white * mouseLight * 0.16;

        /* =================================
           EDGE FADING
        ================================= */

        float vignette = 1.0 - smoothstep(
            0.12,
            1.0,
            length(p) * 1.15
        );

        color *= vignette;

        /* =================================
           SUBTLE GRAIN
        ================================= */

        float grain = random(
            uv * uResolution + fract(time)
        );

        color += (grain - 0.5) * 0.025;

        gl_FragColor = vec4(color, 1.0);

    }

`;

/* =========================================
   INITIALIZATION
========================================= */

export function initWebGL({ reducedMotion = false } = {}) {
    const canvas = document.querySelector("#webgl");

    if (!canvas) return null;

    let renderer;

    try {
        renderer = new THREE.WebGLRenderer({
            canvas,
            antialias: true,
            alpha: false,
            powerPreference: "high-performance",
        });
    } catch (error) {
        console.warn("WebGL initialization failed:", error);

        return null;
    }

    /* =====================================
       RENDERER
    ===================================== */

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));

    renderer.setSize(window.innerWidth, window.innerHeight);

    renderer.setClearColor(0x080808, 1);

    /* =====================================
       SCENE / CAMERA
    ===================================== */

    const scene = new THREE.Scene();

    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    /* =====================================
       UNIFORMS
    ===================================== */

    const uniforms = {
        uTime: {
            value: 0,
        },

        uResolution: {
            value: new THREE.Vector2(window.innerWidth, window.innerHeight),
        },

        uMouse: {
            value: new THREE.Vector2(0.5, 0.5),
        },

        uMouseActive: {
            value: 0,
        },

        uMouseVelocity: {
            value: new THREE.Vector2(0, 0),
        },

        uDistortion: {
            value: 0,
        },
    };

    /* =====================================
       MATERIAL
    ===================================== */

    const material = new THREE.ShaderMaterial({
        uniforms,

        vertexShader,
        fragmentShader,

        depthWrite: false,
        depthTest: false,
    });

    /* =====================================
       GEOMETRY
    ===================================== */

    const geometry = new THREE.PlaneGeometry(2, 2);

    const plane = new THREE.Mesh(geometry, material);

    scene.add(plane);

    /* =====================================
       POINTER STATE
    ===================================== */

    const mouse = new THREE.Vector2(0.5, 0.5);

    const targetVelocity = new THREE.Vector2(0, 0);

    const currentVelocity = new THREE.Vector2(0, 0);

    let mouseActive = 0;

    let targetDistortion = 0;

    let lastPointerX = 0;
    let lastPointerY = 0;

    let hasPointerMoved = false;

    /* =====================================
       POINTER MOVE
    ===================================== */

    function onPointerMove(event) {
        const width = Math.max(window.innerWidth, 1);
        const height = Math.max(window.innerHeight, 1);

        mouse.set(event.clientX / width, 1 - event.clientY / height);

        mouseActive = 1;

        if (hasPointerMoved) {
            const deltaX = (event.clientX - lastPointerX) / width;

            const deltaY = (lastPointerY - event.clientY) / height;

            targetVelocity.set(
                THREE.MathUtils.clamp(deltaX * 12, -1, 1),
                THREE.MathUtils.clamp(deltaY * 12, -1, 1),
            );

            targetDistortion = Math.min(targetVelocity.length(), 1);
        }

        lastPointerX = event.clientX;
        lastPointerY = event.clientY;

        hasPointerMoved = true;
    }

    /* =====================================
       POINTER LEAVE
    ===================================== */

    function onPointerLeave() {
        mouseActive = 0;

        targetVelocity.set(0, 0);

        targetDistortion = 0;

        hasPointerMoved = false;
    }

    window.addEventListener("pointermove", onPointerMove, { passive: true });

    window.addEventListener("pointerleave", onPointerLeave);

    /* =====================================
       RESIZE
    ===================================== */

    function resize() {
        const width = window.innerWidth;
        const height = window.innerHeight;

        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));

        renderer.setSize(width, height);

        uniforms.uResolution.value.set(width, height);
    }

    window.addEventListener("resize", resize);

    /* =====================================
       ANIMATION
    ===================================== */

    const clock = new THREE.Clock();

    let animationFrame = null;

    function render() {
        animationFrame = requestAnimationFrame(render);

        const delta = Math.min(clock.getDelta(), 0.05);

        uniforms.uTime.value = clock.elapsedTime;

        // Smooth mouse following
        uniforms.uMouse.value.lerp(mouse, 1 - Math.pow(0.955, delta * 60));

        // Smooth pointer activation
        uniforms.uMouseActive.value +=
            (mouseActive - uniforms.uMouseActive.value) * 0.06;

        // Smooth velocity
        currentVelocity.lerp(targetVelocity, 1 - Math.pow(0.88, delta * 60));

        // Velocity decay
        targetVelocity.multiplyScalar(Math.pow(0.92, delta * 60));

        uniforms.uMouseVelocity.value.copy(currentVelocity);

        // Smooth distortion intensity
        uniforms.uDistortion.value = THREE.MathUtils.lerp(
            uniforms.uDistortion.value,
            targetDistortion,
            1 - Math.pow(0.92, delta * 60),
        );

        targetDistortion *= Math.pow(0.94, delta * 60);

        renderer.render(scene, camera);
    }

    /* =====================================
       START
    ===================================== */

    if (reducedMotion) {
        uniforms.uTime.value = 1.0;

        renderer.render(scene, camera);
    } else {
        render();
    }

    /* =====================================
       CLEANUP
    ===================================== */

    function destroy() {
        if (animationFrame !== null) {
            cancelAnimationFrame(animationFrame);
        }

        window.removeEventListener("pointermove", onPointerMove);

        window.removeEventListener("pointerleave", onPointerLeave);

        window.removeEventListener("resize", resize);

        geometry.dispose();
        material.dispose();

        renderer.dispose();
    }

    return {
        renderer,
        scene,
        camera,
        uniforms,
        destroy,
    };
}
