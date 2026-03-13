import React, { useRef, useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  TouchableOpacity,
  Animated,
  Easing,
  useWindowDimensions,
} from "react-native";

import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import Svg, { G, Path, Text as SvgText } from "react-native-svg";

const Stack = createNativeStackNavigator();

//////////////////////////////////////////////////////
// DATA
//////////////////////////////////////////////////////

const CATEGORIES = {
  INTIMAS: "intimas",
  PICANTES: "picantes",
  VERDAD: "verdad",
  RETO: "reto",
};

const CATEGORY_CONFIG = {
  [CATEGORIES.INTIMAS]: {
    label: "💜 Íntimas",
    color: "#9b5de5",
    description: "Preguntas profundas",
  },
  [CATEGORIES.PICANTES]: {
    label: "🔥 Picantes",
    color: "#ff8c42",
    description: "Para los atrevidos",
  },
  [CATEGORIES.VERDAD]: {
    label: "💬 Verdad",
    color: "#00c9a7",
    description: "Solo la verdad",
  },
  [CATEGORIES.RETO]: {
    label: "⚡ Reto",
    color: "#e8497a",
    description: "Atrévete",
  },
};

const QUESTIONS = {
  intimas: [
    "¿Cuál ha sido tu momento más vergonzoso en una cita?",
    "¿Qué es lo que más valoras en una pareja?",
    "¿Has tenido sentimientos por alguien en este grupo?",
    "¿Cuál es tu mayor inseguridad?",
  ],

  picantes: [
    "¿Cuál es tu fantasía más recurrente?",
    "¿Qué es lo más atrevido que has hecho en público?",
    "¿Has enviado fotos comprometedoras?",
  ],

  verdad: [
    "¿Alguna vez mentiste a alguien que amabas?",
    "¿Cuál es el secreto que más te pesa?",
  ],

  reto: [
    "Imita a alguien del grupo.",
    "Haz tu mejor cara seductora durante 10 segundos.",
  ],
};

const getRandomQuestion = (category) => {
  const list = QUESTIONS[category];
  return list[Math.floor(Math.random() * list.length)];
};

//////////////////////////////////////////////////////
// HELPERS
//////////////////////////////////////////////////////

const SEGMENTS = [
  "intimas",
  "picantes",
  "verdad",
  "reto",
  "intimas",
  "picantes",
  "verdad",
  "reto",
];

const NUM_SEGMENTS = SEGMENTS.length;
const ANGLE = (2 * Math.PI) / NUM_SEGMENTS;

const polarToCartesian = (cx, cy, r, angleRad) => ({
  x: cx + r * Math.cos(angleRad),
  y: cy + r * Math.sin(angleRad),
});

const buildSlicePath = (cx, cy, r, startAngle, endAngle) => {
  const start = polarToCartesian(cx, cy, r, startAngle);
  const end = polarToCartesian(cx, cy, r, endAngle);
  const largeArc = endAngle - startAngle > Math.PI ? 1 : 0;

  return `M ${cx} ${cy} L ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 1 ${end.x} ${end.y} Z`;
};

//////////////////////////////////////////////////////
// ROULETTE COMPONENT
//////////////////////////////////////////////////////

function RouletteWheel({ onSpinEnd }) {
  const { width } = useWindowDimensions();

  const WHEEL_SIZE = width < 600 ? width * 0.85 : 420;
  const RADIUS = WHEEL_SIZE / 2;

  const spinAnim = useRef(new Animated.Value(0)).current;
  const currentRotation = useRef(0);

  const [spinning, setSpinning] = useState(false);

  const spin = () => {
    if (spinning) return;

    setSpinning(true);

    const spins = 5 + Math.random() * 5;
    const total = spins * 360;

    const newRotation = currentRotation.current + total;
    currentRotation.current = newRotation;

    Animated.timing(spinAnim, {
      toValue: newRotation,
      duration: 3500,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start(() => {
      setSpinning(false);

      const normalized = ((newRotation % 360) + 360) % 360;
      const pointerDeg = (270 - normalized + 360) % 360;

      const index =
        Math.floor((pointerDeg / 360) * NUM_SEGMENTS) % NUM_SEGMENTS;

      onSpinEnd(SEGMENTS[index]);
    });
  };

  const rotate = spinAnim.interpolate({
    inputRange: [0, 360],
    outputRange: ["0deg", "360deg"],
  });

  const cx = RADIUS;
  const cy = RADIUS;

  return (
    <View style={styles.wheelContainer}>
      <View style={styles.pointer} />

      <Animated.View style={{ transform: [{ rotate }] }}>
        <Svg width={WHEEL_SIZE} height={WHEEL_SIZE}>
          <G>
            {SEGMENTS.map((cat, i) => {
              const startAngle = i * ANGLE - Math.PI / 2;
              const endAngle = startAngle + ANGLE;
              const mid = startAngle + ANGLE / 2;

              const labelPos = polarToCartesian(
                cx,
                cy,
                RADIUS * 0.65,
                mid
              );

              const config = CATEGORY_CONFIG[cat];
              const shade = i % 2 ? config.color + "AA" : config.color;

              return (
                <G key={i}>
                  <Path
                    d={buildSlicePath(cx, cy, RADIUS, startAngle, endAngle)}
                    fill={shade}
                    stroke="#111"
                    strokeWidth={2}
                  />

                  <SvgText
                    x={labelPos.x}
                    y={labelPos.y}
                    fill="white"
                    fontSize="12"
                    textAnchor="middle"
                    alignmentBaseline="middle"
                  >
                    {config.label}
                  </SvgText>
                </G>
              );
            })}
          </G>
        </Svg>
      </Animated.View>

      <TouchableOpacity style={styles.spinBtn} onPress={spin}>
        <Text style={styles.spinText}>
          {spinning ? "..." : "GIRAR"}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

//////////////////////////////////////////////////////
// ROULETTE SCREEN
//////////////////////////////////////////////////////

function RouletteScreen({ navigation }) {
  const handleSpinEnd = (category) => {
    const question = getRandomQuestion(category);
    const config = CATEGORY_CONFIG[category];

    navigation.navigate("Question", { question, config });
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" />

      <View style={styles.container}>
        <Text style={styles.title}>🎡 RULETA</Text>

        <RouletteWheel onSpinEnd={handleSpinEnd} />
      </View>
    </SafeAreaView>
  );
}

//////////////////////////////////////////////////////
// QUESTION SCREEN
//////////////////////////////////////////////////////

function QuestionScreen({ route, navigation }) {
  const { question, config } = route.params;

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <View
          style={[
            styles.card,
            { borderColor: config.color },
          ]}
        >
          <Text style={{ color: config.color, fontSize: 18 }}>
            {config.label}
          </Text>

          <Text style={styles.question}>{question}</Text>
        </View>

        <TouchableOpacity
          style={[
            styles.spinBtn,
            { backgroundColor: config.color },
          ]}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.spinText}>Volver a girar</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

//////////////////////////////////////////////////////
// STYLES
//////////////////////////////////////////////////////

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#0d0d0f",
  },

  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },

  title: {
    fontSize: 40,
    fontWeight: "900",
    color: "white",
    marginBottom: 30,
  },

  wheelContainer: {
    alignItems: "center",
  },

  pointer: {
    width: 0,
    height: 0,
    borderLeftWidth: 12,
    borderRightWidth: 12,
    borderBottomWidth: 24,
    borderLeftColor: "transparent",
    borderRightColor: "transparent",
    borderBottomColor: "white",
    marginBottom: -10,
    zIndex: 10,
  },

  spinBtn: {
    marginTop: 30,
    backgroundColor: "#e8497a",
    paddingVertical: 15,
    paddingHorizontal: 50,
    borderRadius: 50,
  },

  spinText: {
    color: "white",
    fontSize: 20,
    fontWeight: "bold",
  },

  card: {
    backgroundColor: "#18181c",
    padding: 30,
    borderRadius: 20,
    borderWidth: 2,
    marginBottom: 30,
    maxWidth: 500,
  },

  question: {
    color: "white",
    fontSize: 22,
    textAlign: "center",
    marginTop: 10,
  },
});

//////////////////////////////////////////////////////
// APP
//////////////////////////////////////////////////////

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Roulette" component={RouletteScreen} />
        <Stack.Screen name="Question" component={QuestionScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}