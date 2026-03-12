"use client";

import Image from "next/image";
import { Modal } from "@/components/studylofi/modal";
import { useUIStore } from "@/hooks/use-ui-store";
import { cn } from "@/lib/utils";
import { SCENES } from "../data/scenes";
import { useSceneStore } from "../hooks/use-scene-store";

export function SceneSelector() {
  const { currentSceneId, setScene } = useSceneStore();
  const { isSceneSelectorOpen, toggleSceneSelector } = useUIStore();

  const categories = Array.from(new Set(SCENES.map((s) => s.category)));

  return (
    <Modal
      isOpen={isSceneSelectorOpen}
      onClose={toggleSceneSelector}
      title="Choose Your Scene"
      maxWidth="4xl"
    >
      <div className="space-y-6 pb-4">
        {categories.map((category) => (
          <div key={category}>
            <h3 className="mb-3 font-bold text-white/50 text-xs uppercase tracking-wider">
              {category}
            </h3>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
              {SCENES.filter((s) => s.category === category).map((scene) => {
                const isActive = currentSceneId === scene.id;
                return (
                  <button
                    key={scene.id}
                    type="button"
                    onClick={() => {
                      setScene(scene.id);
                      toggleSceneSelector();
                    }}
                    className={cn(
                      "group relative aspect-video overflow-hidden rounded-xl transition-all duration-200 active:scale-95",
                      isActive
                        ? "ring-2 ring-white/60 ring-inset"
                        : "ring-1 ring-white/10 ring-inset hover:ring-white/30",
                    )}
                  >
                    <Image
                      src={scene.thumbnail}
                      alt={scene.name}
                      fill
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                    <div className="absolute right-0 bottom-0 left-0 p-2">
                      <p className="line-clamp-2 font-medium text-white text-xs">
                        {scene.name}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </Modal>
  );
}
